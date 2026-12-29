<script lang="ts">
  import { onMount } from 'svelte';
  import { runs, type Run } from '$lib/data';
  import { prefersReducedMotion } from '$lib/reveal';

  type Line = { kind: 'prompt' | 'out'; prompt?: string; text: string; hot?: boolean };

  let lines = $state<Line[]>([
    { kind: 'prompt', prompt: 'demo', text: 'loki add crush' },
    { kind: 'out', text: '     Added crush 0.3.0 from https://raw.githubusercontent.com/Unanimous-Inc/packages/main/index.tdm', hot: true },
    { kind: 'prompt', prompt: 'demo', text: 'loki install' },
    { kind: 'out', text: '     Wrote loki.lock: 0 path dependency(ies), 1 locked package(s)', hot: true }
  ]);
  let typing = $state('');
  let typingPrompt = $state('');
  let showCaret = $state(true);
  let busy = $state(false);

  let termEl: HTMLDivElement;
  let alive = true;
  let runId = 0;
  let speed = 1;
  let lastRun = -1;
  let deck: number[] = [];
  let deckPos = 0;

  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

  const shuffle = (arr: number[]) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const nextRun = (): Run => {
    if (deckPos >= deck.length) {
      deck = shuffle(runs.map((_, i) => i));
      if (deck.length > 1 && deck[0] === lastRun) {
        [deck[0], deck[1]] = [deck[1], deck[0]];
      }
      deckPos = 0;
    }
    const idx = deck[deckPos++];
    lastRun = idx;
    return runs[idx];
  };

  const push = (line: Line) => {
    lines = [...lines, line].slice(-11);
  };

  const scrollTerm = () => {
    if (termEl) termEl.scrollTop = termEl.scrollHeight;
  };

  const typeCommand = async (run: Run, cmd: string, prompt: string, id: number) => {
    typingPrompt = prompt;
    typing = '';
    const fast = prefersReducedMotion();
    for (let i = 0; i < cmd.length; i++) {
      if (!alive || id !== runId) return false;
      typing += cmd[i];
      const base = fast ? 0 : 14 + Math.random() * 34;
      await sleep(base / speed);
      if (Math.random() < 0.06 && !fast) await sleep(70 / speed);
    }
    await sleep(fast ? 0 : 180 / speed);
    if (!alive || id !== runId) return false;
    push({ kind: 'prompt', prompt, text: cmd });
    typing = '';
    typingPrompt = '';
    scrollTerm();
    return true;
  };

  const playRun = async () => {
    const id = ++runId;
    const run = nextRun();
    busy = true;
    for (const step of run.session) {
      if (!alive || id !== runId) return;
      const ok = await typeCommand(run, step.cmd, step.prompt || run.cwd, id);
      if (!ok) return;
      for (const out of step.out) {
        if (!alive || id !== runId) return;
        await sleep(prefersReducedMotion() ? 0 : 70 + Math.random() * 90);
        push({ kind: 'out', text: out, hot: /^( {5}(Added|Wrote|Installed|Updated|Removed|formatted))/.test(out) });
        scrollTerm();
      }
      await sleep(prefersReducedMotion() ? 300 : 620 + Math.random() * 500);
    }
    busy = false;
    await sleep(prefersReducedMotion() ? 900 : 1500 + Math.random() * 900);
    if (!alive || id !== runId) return;
    playRun();
  };

  const jump = () => {
    if (!alive) return;
    runId++;
    busy = true;
    playRun();
  };

  onMount(() => {
    alive = true;
    lines = lines.slice(0, 2);
    const start = () => {
      // a fresh visit never opens on the same run twice in a row
      lastRun = Math.floor(Math.random() * runs.length);
      playRun();
    };
    const t = setTimeout(start, 650);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  });
</script>

<div
  class="term"
  bind:this={termEl}
  role="button"
  tabindex="0"
  aria-label="loki terminal. Press Enter to run another command."
  onpointerenter={() => (speed = 1.7)}
  onpointerleave={() => (speed = 1)}
  onclick={jump}
  onkeydown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      jump();
    }
  }}
>
  <div class="term-head">
    <span>loki</span>
    <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
    <span>rolling, builds from main</span>
  </div>
  <div class="term-body" aria-hidden="true">
    {#each lines as line, i (i)}
      {#if line.kind === 'prompt'}
        <div class="term-line"><span class="term-prompt">{line.prompt} $ </span><span class="term-cmd">{line.text}</span></div>
      {:else}
        <div class="term-line {line.hot ? 'term-out hot' : 'term-out'}">{line.text}</div>
      {/if}
    {/each}
    {#if typingPrompt || typing}
      <div class="term-line">
        <span class="term-prompt">{typingPrompt} $ </span><span class="term-cmd">{typing}</span><span class="caret"></span>
      </div>
    {:else if busy}
      <div class="term-line"><span class="caret"></span></div>
    {/if}
  </div>
  <span class="sr-only">A live loki terminal. Real commands include loki init, loki add, loki install, loki lint and loki tree. Click to run another command.</span>
</div>
