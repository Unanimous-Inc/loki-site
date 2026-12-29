<script lang="ts">
  import '../app.css';
  import { onMount } from 'svelte';

  let { children } = $props();

  onMount(() => {
    document.documentElement.classList.add('js');
  });
</script>

{@render children()}
