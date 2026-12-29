<script lang="ts">
  import { onMount } from 'svelte';
  import { prefersReducedMotion } from '$lib/reveal';

  let canvas: HTMLCanvasElement;

  onMount(() => {
    const reduce = prefersReducedMotion();
    if (reduce) {
      canvas.style.display = 'none';
      return;
    }

    let cleanup = () => {};
    let cancelled = false;

    const start = () => {
      if (cancelled) return;
      const gl = canvas.getContext('webgl2', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: 'low-power'
      });
      if (!gl) {
        canvas.style.display = 'none';
        return;
      }

      const vert = `#version 300 es
      in vec2 a_base;
      in float a_seed;
      in float a_size;
      uniform float u_time;
      uniform vec2 u_mouse;
      uniform vec2 u_aspect;
      uniform float u_dpr;
      out float v_seed;
      out float v_glow;
      void main() {
        float s = a_seed;
        float t = u_time * (0.1 + s * 0.12);
        vec2 p = a_base * u_aspect;
        p.x += sin(t + s * 31.0) * 0.055;
        p.y += cos(t * 0.83 + s * 17.0) * 0.05;
        vec2 d = p - u_mouse;
        float dist2 = dot(d, d);
        float pull = exp(-dist2 * 2.2);
        vec2 dir = d / (sqrt(dist2) + 0.001);
        vec2 tangent = vec2(-dir.y, dir.x);
        p += dir * pull * 0.11 * u_aspect.y;
        p += tangent * sin(u_time * 0.6 + s * 24.0) * pull * 0.14;
        gl_Position = vec4(p.x / u_aspect.x, p.y, 0.0, 1.0);
        gl_PointSize = a_size * u_dpr * (1.0 + pull * 2.4);
        v_seed = s;
        v_glow = pull;
      }`;

      const frag = `#version 300 es
      precision mediump float;
      in float v_seed;
      in float v_glow;
      uniform float u_opacity;
      out vec4 outColor;
      void main() {
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        if (d > 0.5) discard;
        float a = smoothstep(0.5, 0.04, d);
        vec3 paper = vec3(0.91, 0.93, 0.94);
        vec3 cool = vec3(0.56, 0.66, 1.0);
        vec3 col = mix(paper, cool, smoothstep(0.42, 0.95, v_seed));
        col = mix(col, vec3(0.3, 0.44, 1.0), v_glow * 0.85);
        outColor = vec4(col, a * (0.28 + 0.42 * v_seed) * u_opacity);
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
        canvas.style.display = 'none';
        return;
      }
      gl.useProgram(prog);

      const count = window.innerWidth < 720 ? 700 : 1500;
      const data = new Float32Array(count * 4);
      for (let i = 0; i < count; i++) {
        const r = Math.sqrt(Math.random());
        const a = Math.random() * Math.PI * 2;
        data[i * 4] = Math.cos(a) * r;
        data[i * 4 + 1] = Math.sin(a) * r * 0.86;
        data[i * 4 + 2] = Math.random();
        data[i * 4 + 3] = 1 + Math.random() * 1.9;
      }

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

      const locBase = gl.getAttribLocation(prog, 'a_base');
      const locSeed = gl.getAttribLocation(prog, 'a_seed');
      const locSize = gl.getAttribLocation(prog, 'a_size');
      gl.enableVertexAttribArray(locBase);
      gl.vertexAttribPointer(locBase, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(locSeed);
      gl.vertexAttribPointer(locSeed, 1, gl.FLOAT, false, 16, 8);
      gl.enableVertexAttribArray(locSize);
      gl.vertexAttribPointer(locSize, 1, gl.FLOAT, false, 16, 12);

      const uTime = gl.getUniformLocation(prog, 'u_time');
      const uMouse = gl.getUniformLocation(prog, 'u_mouse');
      const uAspect = gl.getUniformLocation(prog, 'u_aspect');
      const uDpr = gl.getUniformLocation(prog, 'u_dpr');
      const uOpacity = gl.getUniformLocation(prog, 'u_opacity');

      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      let w = 0;
      let h = 0;
      let dpr = 1;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        w = Math.max(1, Math.round(rect.width * dpr));
        h = Math.max(1, Math.round(rect.height * dpr));
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uAspect, rect.width / Math.max(1, rect.height), 1);
        gl.uniform1f(uDpr, dpr);
      };
      resize();

      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      const target = { x: 0, y: 0 };
      const mouse = { x: 0, y: 0 };
      const onMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const aspect = rect.width / Math.max(1, rect.height);
        target.x = (((e.clientX - rect.left) / rect.width) * 2 - 1) * aspect;
        target.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      };
      window.addEventListener('pointermove', onMove, { passive: true });

      let visible = true;
      const io = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0 }
      );
      io.observe(canvas);

      let raf = 0;
      let t0 = performance.now();
      let alpha = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (!visible || document.hidden) return;
        const time = (now - t0) / 1000;
        mouse.x += (target.x - mouse.x) * 0.028;
        mouse.y += (target.y - mouse.y) * 0.028;
        alpha = Math.min(1, alpha + 0.02);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTime, time);
        gl.uniform2f(uMouse, mouse.x, mouse.y);
        gl.uniform1f(uOpacity, alpha);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      raf = requestAnimationFrame(frame);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener('pointermove', onMove);
        gl.deleteBuffer(buf);
        gl.deleteProgram(prog);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      };
    };

    const idle = (window as any).requestIdleCallback as
      | ((cb: () => void, opts?: { timeout: number }) => number)
      | undefined;
    let timer = 0;
    if (idle) {
      idle(start, { timeout: 2200 });
    } else {
      timer = window.setTimeout(start, 120);
    }

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      cleanup();
    };
  });
</script>

<canvas class="hero-canvas" bind:this={canvas} aria-hidden="true"></canvas>
