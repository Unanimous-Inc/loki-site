<script lang="ts">
  import { onMount } from 'svelte';

  let cursorEl: HTMLDivElement;
  let dotEl: HTMLSpanElement;
  let ringEl: HTMLSpanElement;
  let mode = $state('');
  let down = $state(false);
  let visible = $state(false);

  onMount(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (!fine.matches) return;
    document.body.classList.add('has-cursor');

    let tx = -100;
    let ty = -100;
    let dx = -100;
    let dy = -100;
    let rx = -100;
    let ry = -100;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) visible = true;
      const target = e.target;
      if (!(target instanceof Element)) {
        mode = '';
        return;
      }
      if (target.closest('code, pre, .term, .lock-code, .pkg, .chip, [data-cmd]')) {
        mode = 'is-cmd';
      } else if (target.closest('a, button, [role="button"], summary, label')) {
        mode = 'is-link';
      } else {
        mode = '';
      }
    };

    const onDown = () => {
      down = true;
    };
    const onUp = () => {
      down = false;
    };
    const onLeave = () => {
      visible = false;
    };

    const loop = () => {
      dx += (tx - dx) * 0.55;
      dy += (ty - dy) * 0.55;
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      cursorEl.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`;
      dotEl.style.left = `${(dx - tx).toFixed(1)}px`;
      dotEl.style.top = `${(dy - ty).toFixed(1)}px`;
      ringEl.style.left = `${(rx - tx).toFixed(1)}px`;
      ringEl.style.top = `${(ry - ty).toFixed(1)}px`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.body.classList.remove('has-cursor');
    };
  });
</script>

<div
  bind:this={cursorEl}
  class="cursor {mode} {down ? 'is-down' : ''}"
  class:is-hidden={!visible}
  aria-hidden="true"
  style="opacity: {visible ? 1 : 0}"
>
  <span class="cursor-ring" bind:this={ringEl}></span>
  <span class="cursor-dot" bind:this={dotEl}></span>
</div>
