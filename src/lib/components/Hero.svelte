<script lang="ts">
  import { onMount } from 'svelte';
  import ParticleField from './ParticleField.svelte';
  import Terminal from './Terminal.svelte';
  import { clamp, prefersReducedMotion } from '$lib/reveal';

  let heroEl: HTMLElement;

  const letters = [
    { ch: 'l', dx: -34, dy: -16, rot: -9 },
    { ch: 'o', dx: 16, dy: 22, rot: 8 },
    { ch: 'k', dx: 26, dy: -24, rot: -6 },
    { ch: 'i', dx: 48, dy: 28, rot: 12 }
  ];

  onMount(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const h = heroEl?.offsetHeight || 1;
      const p = clamp(window.scrollY / (h * 0.9));
      heroEl.style.setProperty('--p', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  });
</script>

<section class="hero" id="top" bind:this={heroEl} aria-labelledby="hero-title">
  <div class="hero-fallback" aria-hidden="true"></div>
  <ParticleField />
  <div class="hero-vignette" aria-hidden="true"></div>

  <div class="wrap hero-inner">
    <h1 class="hero-word" id="hero-title" aria-label="loki">
      {#each letters as l, i (l.ch)}
        <span
          class="hero-letter"
          style="--i:{i}; --dx:{l.dx}; --dy:{l.dy}; --rot:{l.rot}"
          aria-hidden="true">{l.ch}</span>
      {/each}
      <span class="hero-pixel" aria-hidden="true"></span>
    </h1>

    <div class="hero-sub">
      <div>
        <p class="hero-copy">A package manager for <em>Tandem</em>. Manifest, lock, store.</p>
        <div class="hero-actions">
          <a class="btn solid" href="#install" data-cursor="plus">Install loki</a>
          <a class="btn" href="#what">See the commands</a>
        </div>
      </div>
      <div>
        <Terminal />
        <div class="hero-scroll" aria-hidden="true">
          <i></i>
          <span>scroll, it moves</span>
        </div>
      </div>
    </div>
  </div>
</section>
