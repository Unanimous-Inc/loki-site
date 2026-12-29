<script lang="ts">
  import { checksums } from '$lib/data';
  import { reveal } from '$lib/reveal';

  type Seg = { t?: string; k?: string };
  const lines: Seg[][] = [
    [{ k: 'lockfile' }, { t: ' = 1' }],
    [{ k: 'catalog' }, { t: ' = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm"' }],
    [],
    [{ k: 'package' }, { t: ' "crush" {' }],
    [{ t: '  ' }, { k: 'version' }, { t: ' = "0.3.0"' }],
    [{ t: '  ' }, { k: 'url' }, { t: '     = "https://raw.githubusercontent.com/Unanimous-Inc/packages/main/dist/crush-0.3.0.tar.gz"' }],
    [{ t: '  ' }, { k: 'sha256' }, { t: '  = "1f32a68a2cb4868bf330b55f89c4967f35e2f02966019b68aef684fddc42727a"' }],
    [{ t: '  ' }, { k: 'require' }, { t: ' = []' }],
    [{ t: '}' }]
  ];

  const facts = [
    { big: '7', label: 'checks on every fetch before unpack' },
    { big: '64 MiB', label: 'download cap, refused before it is written' },
    { big: '0', label: 'network calls in loki verify' },
    { big: '1', label: 'shared store at ~/.loki/store/<sha256>/' }
  ];
</script>

<section class="sec-pad" id="lock" aria-labelledby="lock-title">
  <div class="wrap lock">
    <div class="lock-side">
      <p class="kicker reveal" use:reveal><b>03</b> / lockfile</p>
      <h2 class="sec-title" id="lock-title">
        <span class="rise" use:reveal style="--d:40"><span>exact,</span></span>
        <span class="rise" use:reveal style="--d:120"><span>every time.</span></span>
      </h2>
      <p class="lede reveal" use:reveal style="--d:200">
        loki.lock holds exact versions only, sorted by name, one fixed field order. Every locked package carries the url, the sha256 and the tree digest it resolved to.
      </p>
      <div class="lock-facts reveal" use:reveal style="--d:260">
        {#each facts as f (f.label)}
          <div class="lock-fact">
            <b>{f.big}</b>
            <span>{f.label}</span>
          </div>
        {/each}
      </div>
    </div>

    <div>
      <pre class="lock-code" use:reveal aria-label="loki.lock example"><code>{#each lines as segs, i (i)}<span class="lock-line {i === 6 ? 'hit' : ''}" style="--i:{i}">{#each segs as s (s)}{#if s.k}<b>{s.k}</b>{/if}{#if s.t}<span class="v">{s.t}</span>{/if}{/each}
</span>{/each}</code></pre>

      <div class="checksum" aria-hidden="true">
        <div class="checksum-track">
          {#each [...checksums, ...checksums] as sum, i (i)}
            <span><b>{sum.slice(0, 8)}</b>{sum.slice(8)}</span>
          {/each}
        </div>
      </div>
    </div>
  </div>
</section>
