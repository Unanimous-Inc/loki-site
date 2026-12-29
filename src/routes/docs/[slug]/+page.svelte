<script lang="ts">
  import DocArticle from '$lib/components/DocArticle.svelte';

  let { data } = $props();
</script>

<svelte:head>
  <title>{data.title} | loki docs</title>
  <meta name="description" content={`loki docs: ${data.title}`} />
</svelte:head>

<DocArticle html={data.html} />
