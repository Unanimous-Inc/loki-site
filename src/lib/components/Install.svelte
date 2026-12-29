<script lang="ts">
  import { onMount } from 'svelte';
  import { installLine, repoUrl } from '$lib/data';
  import { reveal, prefersReducedMotion } from '$lib/reveal';

  let sectionEl: HTMLElement;
  let confettiEl: HTMLDivElement;
  let btnEl: HTMLButtonElement;
  let copied = $state(false);
  let status = $state('');
  let confetti: { id: number; txt: string; left: number; top: number; cx: string; cy: string; cr: string; delay: string }[] = $state([]);
  let counter = 0;

  const bloom = (v: number) => {
    sectionEl?.style.setProperty('--bloom', v.toFixed(3));
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(installLine);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = installLine;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* no clipboard */
      }
      ta.remove();
    }
    copied = true;
    status = 'Install command copied';
    bloom(1);
    window.setTimeout(() => bloom(0.15), 1500);
    window.setTimeout(() => {
      copied = false;
    }, 1800);
    if (prefersReducedMotion()) return;

    const rect = btnEl.getBoundingClientRect();
    const host = confettiEl.getBoundingClientRect();
    const ox = rect.left + rect.width / 2 - host.left;
    const oy = rect.top + rect.height / 2 - host.top;
    const batch = Array.from({ length: 26 }, () => {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
      const dist = 90 + Math.random() * 300;
      const id = counter++;
      return {
        id,
        txt: '+ loki',
        left: ox,
        top: oy,
        cx: `${Math.cos(angle) * dist}px`,
        cy: `${Math.sin(angle) * dist + 120}px`,
        cr: `${(Math.random() - 0.5) * 140}deg`,
        delay: `${Math.random() * 90}ms`
      };
    });
    confetti = [...confetti, ...batch];
    window.setTimeout(() => {
      confetti = confetti.filter((c) => !batch.some((b) => b.id === c.id));
    }, 1600);
  };

  const magnet = (e: PointerEvent) => {
    if (prefersReducedMotion()) return;
    const r = btnEl.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    btnEl.style.transform = `translate(${Math.max(-9, Math.min(9, dx * 0.22))}px, ${Math.max(-7, Math.min(7, dy * 0.22))}px)`;
    bloom(0.55);
  };

  const unmagnet = () => {
    btnEl.style.transform = '';
    if (!copied) bloom(0.12);
  };

  onMount(() => {
    bloom(0.12);
  });
</script>

<section class="sec-pad install" id="install" aria-labelledby="install-title" bind:this={sectionEl}>
  <div class="install-bloom" aria-hidden="true"></div>
  <div class="wrap install-inner">
    <p class="kicker reveal" use:reveal><b>05</b> / install</p>
    <h2 class="sec-title" id="install-title">
      <span class="rise" use:reveal style="--d:40"><span>install loki.</span></span>
    </h2>
    <p class="lede reveal" use:reveal style="--d:160">
      One binary for Linux x86_64 and macOS (Apple silicon and Intel) from the rolling latest release. loki is never pinned. loki update replaces it with the latest build.
    </p>

    <div class="install-cmd reveal" use:reveal style="--d:220">
      <code data-cmd>{installLine}</code>
      <button
        class="copy-btn {copied ? 'copied' : ''}"
        bind:this={btnEl}
        onclick={copy}
        onpointermove={magnet}
        onpointerleave={unmagnet}
        aria-label="Copy the loki install command"
      >{copied ? 'copied' : 'copy'}</button>
    </div>
    <span class="sr-only" aria-live="polite">{status}</span>

    <p class="install-note reveal" use:reveal style="--d:280">
      The installer reads uname, downloads the archive for this machine and checks it against the release's <code>SHA256SUMS</code>. Tarballs, checksums and <code>install.sh</code> live on the <a href="{repoUrl}/releases/latest" rel="noopener">latest release</a>. From source, with Tandem on PATH: <code>git clone https://github.com/Unanimous-Inc/loki &amp;&amp; cd loki &amp;&amp; make</code>. Then <code>loki add &lt;name&gt;</code> and <code>loki install</code>.
    </p>
    <div class="install-alt reveal" use:reveal style="--d:320">
      <a class="btn solid" href="{repoUrl}#readme" rel="noopener">Read the README</a>
      <a class="btn" href="#docs">All docs</a>
    </div>
  </div>
  <div class="confetti" bind:this={confettiEl} aria-hidden="true">
    {#each confetti as c (c.id)}
      <span style="left:{c.left}px; top:{c.top}px; --cx:{c.cx}; --cy:{c.cy}; --cr:{c.cr}; animation-delay:{c.delay}">{c.txt}</span>
    {/each}
  </div>
</section>
