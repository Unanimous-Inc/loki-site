<script lang="ts">
  import { onMount } from 'svelte';
  import { repoUrl } from '$lib/data';

  let scrolled = $state(false);

  onMount(() => {
    const onScroll = () => {
      scrolled = window.scrollY > 12;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  });
</script>

<header class="site-head {scrolled ? 'scrolled' : ''}">
  <div class="wrap">
    <a class="brand" href="#top" aria-label="loki, top of page">
      <img src="/mark.svg" alt="" width="22" height="22" />
      <span>loki</span>
    </a>
    <nav class="nav" aria-label="Primary">
      <a href="#what">commands</a>
      <a href="#catalog" class="nav-hide">catalog</a>
      <a href="#lock" class="nav-hide">lockfile</a>
      <a href="#install">install</a>
      <a href="/docs" data-sveltekit-reload>manual</a>
      <a href="#docs">docs</a>
      <a href="{repoUrl}" rel="noopener">github</a>
    </nav>
  </div>
</header>
