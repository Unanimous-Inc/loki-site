<script lang="ts">
  import { reveal } from '$lib/reveal';
  import { repoUrl, catalogRepo, tandemRepo, crushRepo } from '$lib/data';

  const docs = [
    { name: 'loki README', host: 'github.com/Unanimous-Inc/loki', href: `${repoUrl}#readme`, note: 'every command, manifest key, lock rule and the proof' },
    { name: 'the catalog', host: 'Unanimous-Inc/packages', href: `${catalogRepo}/blob/main/docs/catalog.md`, note: '19 packages, 26 versions, every sha256' },
    { name: 'index.tdm', host: 'Unanimous-Inc/packages', href: catalogRepo, note: 'the file loki resolves against, one line per version' },
    { name: 'changelog', host: 'Unanimous-Inc/loki', href: `${repoUrl}/blob/main/CHANGELOG.md`, note: 'what changed in the rolling build' },
    { name: 'crush', host: 'Unanimous-Inc/crush', href: crushRepo, note: 'a lossless compressor, published in this catalog' },
    { name: 'tandem', host: 'Unanimous-Inc/tandem', href: tandemRepo, note: 'the compiler loki is written in' }
  ];
</script>

<section class="sec-pad" id="docs" aria-labelledby="docs-title">
  <div class="wrap">
    <p class="kicker reveal" use:reveal><b>06</b> / docs and repo</p>
    <h2 class="sec-title" id="docs-title">
      <span class="rise" use:reveal style="--d:40"><span>read it</span></span>
      <span class="rise" use:reveal style="--d:120"><span>at the source.</span></span>
    </h2>

    <div class="docs-list">
      <a class="doc-row reveal" use:reveal href="/docs" data-sveltekit-reload>
        <span class="num">00</span>
        <span class="name">the manual<span class="sr-only">: install, manifest, lockfile, every command and troubleshooting</span></span>
        <span class="host">loki.artificialx.dev/docs</span>
      </a>
      {#each docs as doc, i (doc.name)}
        <a class="doc-row reveal" use:reveal style="--d:{i * 40}" href={doc.href} rel="noopener">
          <span class="num">{String(i + 1).padStart(2, '0')}</span>
          <span class="name">{doc.name}<span class="sr-only">: {doc.note}</span></span>
          <span class="host">{doc.host}</span>
        </a>
      {/each}
    </div>
  </div>
</section>
