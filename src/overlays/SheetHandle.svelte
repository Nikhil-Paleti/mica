<!--
  Internal: the drag handle on top of a bottom Sheet, Material's. The sheet
  opens at its content's height, half the screen at most. Drag the handle, or
  press it, for the rest of a taller one; drag it down, or press it again, to
  close. It steers the sheet, its parent, with --pull (px dragged down) and
  data-tall; Sheet.svelte's CSS does the rest. Not exported from mica.
-->
<script lang="ts">
  let { label, onclose }: { label: string; onclose: () => void } = $props();

  let handle: HTMLButtonElement;
  let tall = $state(false);
  let drag:
    | { from: number; y: number; at: number; speed: number; more: boolean }
    | undefined;
  let dragged = false;

  const sheet = () => handle.parentElement!;
  const pull = (px: number) =>
    sheet().style.setProperty("--pull", `${Math.round(px)}px`);

  /** Whether the content goes on past the sheet's first height. */
  function more() {
    const body = sheet().querySelector(".mica-panel-body");
    return tall || (!!body && body.scrollHeight > body.clientHeight + 1);
  }

  function grow(to: boolean) {
    tall = to;
    sheet().toggleAttribute("data-tall", to);
    pull(0);
  }

  function onclick() {
    // The click that ends a drag has already done its work.
    if (dragged) return;
    if (!tall && more()) grow(true);
    else onclose();
  }

  function onpointerdown(event: PointerEvent) {
    if (event.button !== 0) return;
    handle.setPointerCapture(event.pointerId);
    const y = event.clientY;
    drag = { from: y, y, at: event.timeStamp, speed: 0, more: more() };
  }

  function onpointermove(event: PointerEvent) {
    if (!drag) return;
    const time = event.timeStamp - drag.at;
    if (time > 0) drag.speed = (event.clientY - drag.y) / time;
    drag.y = event.clientY;
    drag.at = event.timeStamp;
    const by = drag.y - drag.from;
    if (!dragged && Math.abs(by) < 4) return;
    dragged = true;
    sheet().toggleAttribute("data-pulled", true);
    pull(by);
  }

  /** Settles at the nearest height, a flick counting as 200ms more. */
  function onpointerup(event: PointerEvent) {
    if (!drag) return;
    const { speed, more } = drag;
    drag = undefined;
    if (!dragged) return;
    // Touch screens send no click after a drag, so it can't wait for one.
    setTimeout(() => (dragged = false));
    const node = sheet();
    const half = window.innerHeight / 2;
    const { top, height } = node.getBoundingClientRect();
    const left =
      window.innerHeight - top - (event.type === "pointerup" ? speed * 200 : 0);
    node.toggleAttribute("data-pulled", false);
    if (left < Math.min(half, height) / 2) onclose();
    else grow(more && left > half * 1.2);
  }
</script>

<button
  bind:this={handle}
  type="button"
  class="mica-sheet-handle"
  aria-label={label}
  aria-expanded={tall}
  {onclick}
  {onpointerdown}
  {onpointermove}
  {onpointerup}
  onpointercancel={onpointerup}
>
  <span></span>
</button>

<style>
  @layer mica {
    /* Material's handle: 32 by 4, 16 above and below it, in the sheet's top
       48px, which all take the press and the drag. */
    .mica-sheet-handle {
      position: relative;
      z-index: 1;
      flex: none;
      width: 100%;
      height: var(--mica-control-lg);
      margin: 0 0 calc(-1 * var(--mica-space-3));
      padding: var(--mica-space-4) 0;
      border: 0;
      background: none;
      outline: none;
      cursor: grab;
      touch-action: none;
    }
    span {
      display: block;
      width: var(--mica-space-8);
      height: var(--mica-space-1);
      margin: 0 auto var(--mica-space-3);
      border-radius: var(--mica-shape-full);
      background: var(--mica-on-surface-variant);
    }
    .mica-sheet-handle:active {
      cursor: grabbing;
    }
    .mica-sheet-handle:focus-visible span {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
  }
</style>
