<script lang="ts">
  import Grain from '$lib/components/Grain.svelte';
  import Cursor from '$lib/components/Cursor.svelte';
  import Spine from '$lib/components/Spine.svelte';
  import Header from '$lib/components/Header.svelte';
  import Hero from '$lib/components/Hero.svelte';
  import ScrollFilm from '$lib/components/ScrollFilm.svelte';
  import Beats from '$lib/components/Beats.svelte';
  import Catalog from '$lib/components/Catalog.svelte';
  import Lock from '$lib/components/Lock.svelte';
  import Compare from '$lib/components/Compare.svelte';
  import Install from '$lib/components/Install.svelte';
  import Docs from '$lib/components/Docs.svelte';
  import Footer from '$lib/components/Footer.svelte';

  const title = 'loki: a package manager for Tandem';
  const description =
    'loki installs, locks and vendors packages for Tandem projects. Manifest in package.tdm, lock in loki.lock, store in ~/.loki/store. One rolling binary.';
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
</svelte:head>

<a class="skip" href="#what">Skip to content</a>
<Grain />
<Cursor />
<Spine />
<Header />

<main id="main">
  <Hero />
  <ScrollFilm />
  <Beats />
  <Catalog />
  <Lock />
  <Compare />
  <Install />
  <Docs />
</main>

<Footer />
