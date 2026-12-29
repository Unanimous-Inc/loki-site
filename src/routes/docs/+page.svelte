<script lang="ts">
  import DocArticle from '$lib/components/DocArticle.svelte';
  import { getDoc } from '$lib/docs';

  const doc = getDoc('');
</script>

<svelte:head>
  <title>loki docs</title>
  <meta
    name="description"
    content="The loki manual: install, quick start, package.tdm, loki.toon, loki.lock, commands, catalog, store, diagnostics and troubleshooting."
  />
</svelte:head>

{#if doc}
  <DocArticle html={doc.html} />
{/if}
