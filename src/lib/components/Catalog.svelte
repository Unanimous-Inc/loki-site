<script lang="ts">
  import { onMount } from 'svelte';
  import { packages, catalogRepo } from '$lib/data';
  import { clamp, prefersReducedMotion, reveal } from '$lib/reveal';

  let stageEl: HTMLDivElement;
  let trackEl: HTMLDivElement;
  let cardEls: HTMLElement[] = [];

  onMount(() => {
    cardEls = Array.from(trackEl.querySelectorAll<HTMLElement>('.pkg'));
    if (prefersReducedMotion()) return;
    let raf = 0;
    let mode: 'pin' | 'scroll' = 'pin';

    const measureMode = () => {
      mode = window.matchMedia('(max-width: 900px)').matches ? 'scroll' : 'pin';
    };

    const setK = (card: HTMLElement, centerX: number, viewW: number, span: number) => {
      const d = Math.abs(centerX - viewW / 2) / span;
      const k = Math.pow(clamp(1 - d), 1.5);
      card.style.setProperty('--k', k.toFixed(3));
    };

    const frame = () => {
      raf = 0;
      if (mode === 'pin') {
        const rect = stageEl.getBoundingClientRect();
        const range = Math.max(1, stageEl.offsetHeight - window.innerHeight);
        const p = clamp(-rect.top / range);
        const maxX = Math.max(0, trackEl.scrollWidth - window.innerWidth + (window.innerWidth < 1200 ? 24 : 0));
        const x = -maxX * p;
        trackEl.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
        const span = window.innerWidth * 0.46;
        for (const card of cardEls) {
          const cx = card.offsetLeft + card.offsetWidth / 2 + x;
          setK(card, cx, window.innerWidth, span);
        }
      } else {
        const rect = trackEl.getBoundingClientRect();
        const span = Math.max(180, rect.width * 0.42);
        for (const card of cardEls) {
          const cr = card.getBoundingClientRect();
          setK(card, cr.left + cr.width / 2, rect.left * 2 + rect.width, span);
        }
      }
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };

    measureMode();
    request();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', () => {
      measureMode();
      request();
    });
    trackEl.addEventListener('scroll', request, { passive: true });

    return () => {
      window.removeEventListener('scroll', request);
      trackEl.removeEventListener('scroll', request);
      if (raf) cancelAnimationFrame(raf);
    };
  });
</script>

<section class="catalog" id="catalog" aria-labelledby="catalog-title">
  <div class="wrap catalog-head">
    <div>
      <p class="kicker reveal" use:reveal><b>02</b> / catalog</p>
      <h2 class="sec-title" id="catalog-title">
        <span class="rise" use:reveal style="--d:40"><span>the catalog.</span></span>
      </h2>
      <p class="lede reveal" use:reveal style="--d:160">
        Every published package version lives in one index. One line, one sha256, one tarball. Scroll across to read it.
      </p>
    </div>
    <div class="catalog-count reveal" use:reveal style="--d:220">
      19 packages<br />26 published versions<br />2 named, no release yet
    </div>
  </div>

  <div class="catalog-stage" bind:this={stageEl}>
    <div class="catalog-sticky">
      <div class="catalog-track" bind:this={trackEl}>
        {#each packages as pkg (pkg.name)}
          <article class="pkg" aria-labelledby="pkg-{pkg.name}">
            <div>
              <span class="pkg-vlabel">latest version</span>
              <span class="pkg-latest">{pkg.latest}</span>
              <h3 class="pkg-name" id="pkg-{pkg.name}">{pkg.name}</h3>
              <p class="pkg-line">{pkg.line}</p>
            </div>
            <div>
              <div class="pkg-meta">
                <span>versions <b>{pkg.versions.join(', ')}</b></span>
                <span>source <b>{pkg.owner}</b></span>
              </div>
              <div class="pkg-cmd" data-cmd>$ loki add {pkg.name}</div>
            </div>
          </article>
        {/each}
        <article class="pkg-end">
          <strong>19 packages, 26 versions.</strong>
          <span>bell and discord-tdm are named for the catalog and have no release artefact yet, so index.tdm has no line for them.</span>
          <code>index.tdm is the source of truth</code>
          <a class="btn" href="{catalogRepo}/blob/main/docs/catalog.md" rel="noopener">Read docs/catalog.md</a>
        </article>
      </div>
    </div>
  </div>
</section>
