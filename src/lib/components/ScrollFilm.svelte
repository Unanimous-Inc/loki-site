<script lang="ts">
  import { onMount } from 'svelte';
  import { clamp, prefersReducedMotion } from '$lib/reveal';

  let sectionEl: HTMLElement;
  let canvas: HTMLCanvasElement;
  let fallback = $state(false);
  let caption = $state('the word');

  const staticLock = `lockfile = 1
catalog = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"

package "crush" {
  version = "0.3.0"
  url     = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.3.0.tar.gz"
  sha256  = "1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a"
  require = []
}`;

  const sampleText = (
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
    W: number,
    H: number,
    aspect: number,
    fitW: number,
    fitH: number,
    step: number,
    jitter = 0.008
  ) => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#fff';
    draw(ctx, W, H);
    const img = ctx.getImageData(0, 0, W, H).data;
    const pts: [number, number][] = [];
    const availW = 2 * aspect * fitW;
    const availH = 2 * fitH;
    const scale = Math.min(availW / W, availH / H);
    for (let y = 0; y < H; y += step) {
      for (let x = 0; x < W; x += step) {
        const a = img[(y * W + x) * 4 + 3];
        if (a > 120) {
          pts.push([(x - W / 2) * scale + (Math.random() - 0.5) * jitter, -(y - H / 2) * scale + (Math.random() - 0.5) * jitter]);
        }
      }
    }
    return pts;
  };

  const buildTargets = (aspect: number, N: number) => {
    const wordPts = sampleText(
      (ctx, W, H) => {
        ctx.font = "900 300px Archivo, 'Helvetica Neue', Arial, sans-serif";
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('loki', W / 2, H / 2 + 12);
      },
      1100,
      400,
      aspect,
      0.88,
      0.42,
      4
    );

    const lines = [
      'lockfile = 1',
      'catalog = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"',
      '',
      'package "crush" {',
      '  version = "0.3.0"',
      '  sha256  = "1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a"',
      '  require = []',
      '}'
    ];
    const lockPts = sampleText(
      (ctx, W, H) => {
        ctx.font = "500 40px 'JetBrains Mono', ui-monospace, monospace";
        ctx.textBaseline = 'top';
        const lh = 64;
        lines.forEach((line, i) => {
          for (let ch = 0; ch < line.length; ch++) {
            const prefix = line.slice(0, ch + 1);
            const w = ctx.measureText(prefix).width;
            if (w > W - 80) break;
            ctx.fillText(line[ch], 40 + ctx.measureText(line.slice(0, ch)).width, 34 + i * lh);
          }
        });
      },
      1200,
      600,
      aspect,
      0.8,
      0.5,
      4
    );

    const scatter: [number, number][] = [];
    for (let i = 0; i < N; i++) {
      const r = Math.sqrt(Math.random());
      const a = Math.random() * Math.PI * 2;
      scatter.push([Math.cos(a) * r * aspect, Math.sin(a) * r]);
    }

    const pick = (pts: [number, number][]) => {
      if (!pts.length) return [0, 0] as [number, number];
      return pts[Math.floor(Math.random() * pts.length)];
    };

    const data = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) {
      const w = pick(wordPts);
      const l = pick(lockPts);
      const s = scatter[i];
      data[i * 8] = s[0];
      data[i * 8 + 1] = s[1];
      data[i * 8 + 2] = w[0];
      data[i * 8 + 3] = w[1];
      data[i * 8 + 4] = l[0];
      data[i * 8 + 5] = l[1];
      data[i * 8 + 6] = Math.random();
      data[i * 8 + 7] = 1 + Math.random() * 1.7;
    }
    return data;
  };

  onMount(() => {
    if (prefersReducedMotion()) {
      fallback = true;
      return;
    }

    let cleanup = () => {};
    let cancelled = false;

    const start = async () => {
      if (cancelled) return;
      try {
        await Promise.all([
          document.fonts.load("900 300px Archivo"),
          document.fonts.load("500 40px 'JetBrains Mono'")
        ]);
      } catch {
        /* fonts fall back */
      }
      if (cancelled) return;

      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power'
      });
      if (!gl) {
        fallback = true;
        return;
      }

      const vert = `#version 300 es
      in vec2 a_scatter;
      in vec2 a_word;
      in vec2 a_lock;
      in float a_seed;
      in float a_size;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform vec2 u_aspect;
      uniform float u_g1;
      uniform float u_g2;
      uniform float u_dpr;
      out float v_seed;
      out float v_lock;
      out float v_glow;
      void main() {
        float s = a_seed;
        vec2 p = mix(a_scatter, a_word, u_g1);
        p = mix(p, a_lock, u_g2);
        float t = u_time * (0.22 + s * 0.28);
        p += vec2(sin(t + s * 40.0), cos(t * 1.1 + s * 27.0)) * 0.011 * (1.0 - u_g2 * 0.45);
        vec2 d = p - u_mouse;
        float dist2 = dot(d, d);
        float pull = exp(-dist2 * 2.8);
        p += (d / (sqrt(dist2) + 0.001)) * pull * 0.055;
        gl_Position = vec4(p.x / u_aspect.x, p.y, 0.0, 1.0);
        gl_PointSize = a_size * u_dpr * (1.0 + pull * 1.6);
        v_seed = s;
        v_lock = u_g2;
        v_glow = pull;
      }`;

      const frag = `#version 300 es
      precision mediump float;
      in float v_seed;
      in float v_lock;
      in float v_glow;
      out vec4 outColor;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.05, d);
        vec3 paper = vec3(0.91, 0.93, 0.94);
        vec3 lockc = vec3(0.44, 0.58, 1.0);
        vec3 hot = vec3(0.3, 0.44, 1.0);
        vec3 col = mix(paper, lockc, smoothstep(0.4, 0.95, v_seed) * 0.6 + v_lock * 0.5);
        col = mix(col, hot, v_glow * 0.7);
        outColor = vec4(col, a * (0.42 + 0.4 * v_seed));
      }`;

      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, vert);
      const fs = compile(gl.FRAGMENT_SHADER, frag);
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        fallback = true;
        return;
      }
      gl.useProgram(prog);

      const stride = 32;
      const locScatter = gl.getAttribLocation(prog, 'a_scatter');
      const locWord = gl.getAttribLocation(prog, 'a_word');
      const locLock = gl.getAttribLocation(prog, 'a_lock');
      const locSeed = gl.getAttribLocation(prog, 'a_seed');
      const locSize = gl.getAttribLocation(prog, 'a_size');

      const uTime = gl.getUniformLocation(prog, 'u_time');
      const uMouse = gl.getUniformLocation(prog, 'u_mouse');
      const uAspect = gl.getUniformLocation(prog, 'u_aspect');
      const uG1 = gl.getUniformLocation(prog, 'u_g1');
      const uG2 = gl.getUniformLocation(prog, 'u_g2');
      const uDpr = gl.getUniformLocation(prog, 'u_dpr');

      let count = window.innerWidth < 720 ? 2100 : 4600;
      let buf = gl.createBuffer();
      let aspect = 1;

      const upload = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
        gl.viewport(0, 0, canvas.width, canvas.height);
        aspect = rect.width / Math.max(1, rect.height);
        count = rect.width < 720 ? 2100 : 4600;
        const data = buildTargets(aspect, count);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(locScatter);
        gl.vertexAttribPointer(locScatter, 2, gl.FLOAT, false, stride, 0);
        gl.enableVertexAttribArray(locWord);
        gl.vertexAttribPointer(locWord, 2, gl.FLOAT, false, stride, 8);
        gl.enableVertexAttribArray(locLock);
        gl.vertexAttribPointer(locLock, 2, gl.FLOAT, false, stride, 16);
        gl.enableVertexAttribArray(locSeed);
        gl.vertexAttribPointer(locSeed, 1, gl.FLOAT, false, stride, 24);
        gl.enableVertexAttribArray(locSize);
        gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, stride, 28);
        gl.uniform2f(uAspect, aspect, 1);
        gl.uniform1f(uDpr, dpr);
      };
      upload();

      let resizeTimer = 0;
      const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(upload, 200);
      };
      window.addEventListener('resize', onResize, { passive: true });

      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const target = { x: 99, y: 99 };
      const mouse = { x: 99, y: 99 };
      const onMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const a = rect.width / Math.max(1, rect.height);
        target.x = (((e.clientX - rect.left) / rect.width) * 2 - 1) * a;
        target.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let near = false;
      const io = new IntersectionObserver(
        (entries) => {
          near = entries[0]?.isIntersecting ?? false;
        },
        { rootMargin: '25% 0px 25% 0px', threshold: 0 }
      );
      io.observe(sectionEl);

      const smooth = (a: number, b: number, x: number) => {
        const t = clamp((x - a) / (b - a));
        return t * t * (3 - 2 * t);
      };

      let raf = 0;
      let t0 = performance.now();
      let last = t0;
      let g1 = 0;
      let g2 = 0;
      let lastCap = '';
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const dt = Math.min(0.1, Math.max(0.001, (now - last) / 1000));
        last = now;
        if (!near || document.hidden) return;
        const rect = sectionEl.getBoundingClientRect();
        const range = Math.max(1, rect.height - window.innerHeight);
        const p = clamp(-rect.top / range);
        const tg1 = smooth(0.03, 0.38, p);
        const tg2 = smooth(0.52, 0.86, p);
        const k = 1 - Math.exp(-dt * 12);
        g1 += (tg1 - g1) * k;
        g2 += (tg2 - g2) * k;
        mouse.x += (target.x - mouse.x) * Math.min(1, dt * 3);
        mouse.y += (target.y - mouse.y) * Math.min(1, dt * 3);
        const cap = p < 0.36 ? 'the word' : p < 0.58 ? 'loki' : 'the lockfile';
        if (cap !== lastCap) {
          lastCap = cap;
          caption = cap;
        }
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTime, (now - t0) / 1000);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uG1, g1);
        gl.uniform1f(uG2, g2);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        clearTimeout(resizeTimer);
        io.disconnect();
        window.removeEventListener('resize', onResize);
        window.removeEventListener('pointermove', onMove);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(sectionEl);

    return () => {
      cancelled = true;
      io.disconnect();
      cleanup();
    };
  });
</script>

<section class="film {fallback ? 'static' : ''}" id="film" bind:this={sectionEl} aria-label="Scroll film">
  <div class="film-stage">
    {#if !fallback}
      <canvas class="film-canvas" bind:this={canvas} aria-hidden="true"></canvas>
      <div class="film-cap" aria-hidden="true">
        <h2>{caption}</h2>
        <p>particles gather into the word, then into loki.lock</p>
      </div>
    {/if}
    <div class="film-static">
      <span class="kicker">the scroll film, still</span>
      <p class="film-static-word" aria-hidden="true">loki</p>
      <pre class="film-static-lock" aria-label="loki.lock">{staticLock}</pre>
    </div>
    <span class="sr-only">Scroll film. Particles gather into the word loki, then into the lockfile. The same lock shown here is written by loki install.</span>
  </div>
</section>
