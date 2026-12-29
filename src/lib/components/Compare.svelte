<script lang="ts">
  import { onMount } from 'svelte';
  import { reveal, prefersReducedMotion, easeOutCubic } from '$lib/reveal';

  let sectionEl: HTMLElement;

  onMount(() => {
    const nums = Array.from(sectionEl.querySelectorAll<HTMLElement>('.cmp-num'));
    const finish = () => {
      for (const el of nums) el.textContent = el.dataset.count ?? '0';
    };
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      finish();
      return;
    }
    let raf = 0;
    const run = () => {
      const start = performance.now();
      const dur = 1300;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / dur);
        const e = easeOutCubic(t);
        for (const el of nums) {
          const target = Number(el.dataset.count ?? 0);
          el.textContent = String(Math.round(target * e));
        }
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(sectionEl);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  });

  const manualSteps = [
    'fetch the tarball',
    'check the catalog sha256',
    'list the tar for links and escaping paths',
    'unpack to a staging directory',
    'require a top level package.tdm',
    'hash the unpacked tree',
    'move it into ~/.loki/store/<sha256>/',
    'write the loki.lock block',
    'write the .loki/lib shim'
  ];
</script>

<section class="sec-pad" id="compare" aria-labelledby="compare-title" bind:this={sectionEl}>
  <div class="wrap">
    <p class="kicker reveal" use:reveal><b>04</b> / compare</p>
    <h2 class="sec-title" id="compare-title">
      <span class="rise" use:reveal style="--d:40"><span>two commands,</span></span>
      <span class="rise" use:reveal style="--d:120"><span>or nine steps.</span></span>
    </h2>
    <p class="lede reveal" use:reveal style="--d:200">
      One locked package from the catalog, installed by loki against the same package cloned and locked by hand. The manual steps are the seven fetch checks loki runs, then the lock block and the shim you would write yourself.
    </p>

    <div class="compare-grid">
      <article class="cmp loki reveal" use:reveal>
        <div class="cmp-head">
          <h3>loki</h3>
          <span>loki add, then loki install</span>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="2">2</span>
          <span class="cmp-label">commands typed</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:0.22"></i></div>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="7">7</span>
          <span class="cmp-label">checks run on every fetch, before anything is unpacked</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:1"></i></div>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="0">0</span>
          <span class="cmp-label">source copies in the project. one shared store, a two line shim</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:0"></i></div>
        </div>
        <div class="cmp-notes">
          <ul>
            <li>loki add crush</li>
            <li>loki install</li>
            <li>loki verify answers from the lock, offline</li>
          </ul>
        </div>
      </article>

      <article class="cmp manual reveal" use:reveal style="--d:120">
        <div class="cmp-head">
          <h3>manual clone and lock</h3>
          <span>same package, by hand</span>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="9">9</span>
          <span class="cmp-label">steps done by hand</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:1"></i></div>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="7">7</span>
          <span class="cmp-label">checks to remember every time</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:1"></i></div>
        </div>
        <div class="cmp-row">
          <span class="cmp-num" data-count="1">1</span>
          <span class="cmp-label">copy of the sources in the project</span>
          <div class="cmp-rule" aria-hidden="true"><i style="--w:0.14"></i></div>
        </div>
        <div class="cmp-notes">
          <ol>
            {#each manualSteps as step, i (step)}
              <li class="manual-step" data-n="{i + 1}.">{step}</li>
            {/each}
          </ol>
        </div>
      </article>
    </div>
  </div>
</section>
