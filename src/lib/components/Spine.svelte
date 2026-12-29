<script lang="ts">
  import { onMount } from 'svelte';

  const sections = [
    { id: 'top', num: '00', label: 'loki' },
    { id: 'what', num: '01', label: 'what it does' },
    { id: 'catalog', num: '02', label: 'catalog' },
    { id: 'lock', num: '03', label: 'lockfile' },
    { id: 'compare', num: '04', label: 'compare' },
    { id: 'install', num: '05', label: 'install' },
    { id: 'docs', num: '06', label: 'docs' }
  ];

  let active = $state('top');
  let railEl: HTMLDivElement;

  onMount(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) active = entry.target.id;
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      railEl?.style.setProperty('--progress', p.toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  });
</script>

<aside class="spine" aria-label="Section index">
  <a class="spine-mark" href="#top" aria-label="loki, back to top">
    <img src="/mark.svg" alt="" width="26" height="26" />
  </a>

  <ul class="spine-list">
    {#each sections as s (s.id)}
      <li>
        <a class="spine-link {active === s.id ? 'active' : ''}" href="#{s.id}" aria-current={active === s.id ? 'true' : undefined}>
          {s.num}
          <span class="spine-label">{s.label}</span>
        </a>
      </li>
    {/each}
  </ul>

  <div class="spine-rail" bind:this={railEl} aria-hidden="true"><i></i></div>
  <span class="spine-pct" aria-hidden="true">scroll</span>
</aside>
