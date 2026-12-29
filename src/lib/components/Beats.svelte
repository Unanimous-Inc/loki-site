<script lang="ts">
  import { reveal } from '$lib/reveal';
  import { beats } from '$lib/data';

  const manifestTdm = `# ansi: SGR styling for a terminal.
name     = "ansi"
version  = "0.2.0"
compiler = "4.9.100"
source   = "Unanimous-Inc/packages"
loki     = "loki.toon"`;

  const manifestToon = `entry: src/main.tdm
deps: []
targets[2]:
  - name: lib
    kind: library
    sources[1]: src/main.tdm
  - name: tests
    kind: test
    sources[1]: tests/ansi.tdm
    roots[2]: src,tests`;

  const lockRun = `$ loki install
     Wrote loki.lock: 0 path dependency(ies), 1 locked package(s)`;

  const installTree = `~/.loki/store/<sha256>/                  unpacked package, shared by every project
<project>/.loki/lib/<name>/package.tdm    two line shim
LOKI_PREFIX=<project>/.loki               passed to every compiler child`;
</script>

<section class="sec-pad" id="what" aria-labelledby="what-title">
  <div class="wrap">
    <p class="kicker reveal" use:reveal><b>01</b> / what loki does</p>
    <h2 class="sec-title" id="what-title">
      <span class="rise" use:reveal style="--d:40"><span>manifest,</span></span>
      <span class="rise" use:reveal style="--d:130"><span>lock, install.</span></span>
    </h2>
    <p class="lede reveal" use:reveal style="--d:220">
      Three files decide what a Tandem project is made of. loki reads them, fetches only what the lock names, and keeps the sources in one shared store.
    </p>

    <div class="beats">
      {#each beats as beat, i (beat.key)}
        <article class="beat reveal" use:reveal style="--d:{i * 60}">
          <div class="beat-side">
            <span class="beat-num">0{i + 1}</span>
            <h3 class="beat-title">{beat.title}</h3>
          </div>
          <div class="beat-body">
            <p>{beat.body}</p>
            <div class="chips">
              {#each beat.commands as cmd (cmd)}
                <span class="chip"><b>$</b> {cmd}</span>
              {/each}
            </div>
            {#if beat.key === 'manifest'}
              <pre class="beat-code"><span class="c"># package.tdm</span>
{manifestTdm}

<span class="c"># loki.toon</span>
{manifestToon}</pre>
            {:else if beat.key === 'lock'}
              <pre class="beat-code">{lockRun}</pre>
            {:else}
              <pre class="beat-code">{installTree}</pre>
            {/if}
          </div>
        </article>
      {/each}
    </div>
  </div>
</section>
