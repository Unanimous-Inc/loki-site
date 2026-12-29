<script lang="ts">
  import { page } from '$app/state';
  import { nav } from '$lib/docs';
  import { repoUrl } from '$lib/data';

  let { children } = $props();
  const current = $derived(page.url.pathname);
</script>

<svelte:head>
  <script src="/docs.js" defer></script>
</svelte:head>

<div class="docs-root">
  <header class="docs-head">
    <div class="docs-head-in">
      <a class="brand" href="/" aria-label="loki home">
        <img src="/mark.svg" alt="" width="22" height="22" />
        <span>loki</span>
      </a>
      <nav class="nav" aria-label="Primary">
        <a href="/docs">docs</a>
        <a href="/#install" data-sveltekit-reload>install</a>
        <a href={repoUrl} rel="noopener">github</a>
      </nav>
    </div>
  </header>

  <div class="docs-layout">
    <aside class="docs-side" aria-label="Documentation">
      <p class="kicker">loki manual</p>
      <nav aria-label="Documentation pages">
        <ul>
          {#each nav as item (item.slug)}
            {@const href = item.slug === '' ? '/docs' : `/docs/${item.slug}`}
            <li>
              <a
                href={href}
                data-sveltekit-reload
                class:active={current === href || current === `${href}/`}
              >{item.title}</a>
            </li>
          {/each}
        </ul>
      </nav>
    </aside>

    <main class="docs-main">
      {@render children()}
    </main>
  </div>

  <footer class="docs-foot">
    <div class="docs-foot-in">
      <span>loki for Tandem, rolling release</span>
      <span>2026 Shahzain Khan</span>
      <a href={repoUrl} rel="noopener">github.com/Unanimous-Inc/loki</a>
    </div>
  </footer>
</div>
