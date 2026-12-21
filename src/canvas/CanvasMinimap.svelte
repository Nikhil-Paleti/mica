<script lang="ts">
  import { onMount } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { getCanvas } from "./context";
  import { boundsOf, grow, viewRect, type CanvasRect } from "./geometry";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let { class: className, ref = $bindable(null), ...rest }: Props = $props();

  const canvas = getCanvas();
  let width = $state(0);
  let height = $state(0);
  onMount(() => {
    const root = ref!;
    const observer = new ResizeObserver(() => {
      width = root.clientWidth;
      height = root.clientHeight;
    });
    observer.observe(root);
    return () => observer.disconnect();
  });

  /** What the map shows: every item and the view, a little grown. */
  const shown = $derived.by(() => {
    if (!canvas || !canvas.size.width) return undefined;
    const view = viewRect(canvas.view, canvas.size);
    const all = boundsOf([
      ...[...canvas.items.values()].map((i) => i.rect),
      view,
    ])!;
    return grow(all, Math.max(all.width, all.height) * 0.04);
  });
  /** Map pixels per canvas unit, and where the map's content starts. */
  const fit = $derived.by(() => {
    if (!shown || !width || !height) return undefined;
    const k = Math.min(width / shown.width, height / shown.height);
    return {
      k,
      left: (width - shown.width * k) / 2,
      top: (height - shown.height * k) / 2,
    };
  });
  const place = (r: CanvasRect) =>
    fit && shown
      ? {
          x: fit.left + (r.x - shown.x) * fit.k,
          y: fit.top + (r.y - shown.y) * fit.k,
          width: Math.max(1, r.width * fit.k),
          height: Math.max(1, r.height * fit.k),
        }
      : undefined;
  const boxes = $derived(
    canvas && fit
      ? [...canvas.items].map(([id, entry]) => ({
          id,
          color: canvas.frames.get(id)?.color,
          tint: entry.tint,
          at: place(entry.rect)!,
        }))
      : [],
  );
  /** Frames first, so the items draw over them. */
  const ordered = $derived([
    ...boxes.filter((b) => b.color),
    ...boxes.filter((b) => !b.color),
  ]);
  const view = $derived(
    canvas && fit ? place(viewRect(canvas.view, canvas.size)) : undefined,
  );

  /** Centers the canvas's view on the map point under the pointer. */
  function look(event: PointerEvent) {
    if (!canvas || !fit || !shown || !ref) return;
    const box = ref.getBoundingClientRect();
    canvas.panTo({
      x: shown.x + (event.clientX - box.left - fit.left) / fit.k,
      y: shown.y + (event.clientY - box.top - fit.top) / fit.k,
    });
  }
  let dragging = $state(false);
</script>

<!-- A pointer aid only: the keys already move the view, so it is hidden from screen readers. -->
<div
  aria-hidden="true"
  {...rest}
  bind:this={ref}
  class={["mica-canvas-minimap", className]}
  class:dragging
  onpointerdown={(event) => {
    if (event.pointerType !== "touch" && event.button !== 0) return;
    event.preventDefault();
    ref?.setPointerCapture?.(event.pointerId);
    dragging = true;
    look(event);
  }}
  onpointermove={(event) => dragging && look(event)}
  onpointerup={() => (dragging = false)}
  onpointercancel={() => (dragging = false)}
>
  {#if fit}
    <svg {width} {height}>
      {#each ordered as box (box.id)}
        <rect
          class={box.color ? "frame" : ["item", box.tint && "tinted"]}
          style:--hue={box.color ?? box.tint}
          x={box.at.x}
          y={box.at.y}
          width={box.at.width}
          height={box.at.height}
          rx={box.color ? 3 : 1}
        />
      {/each}
      {#if view}
        <rect
          class="view"
          x={view.x}
          y={view.y}
          width={view.width}
          height={view.height}
          rx="3"
        />
      {/if}
    </svg>
  {/if}
</div>

<style>
  @layer mica {
    /* Sits in a CanvasSurface's overlay, at its bottom left; a class moves it. */
    .mica-canvas-minimap {
      position: absolute;
      left: var(--mica-space-4);
      bottom: var(--mica-space-4);
      width: var(--mica-canvas-minimap-width);
      height: var(--mica-canvas-minimap-height);
      overflow: hidden;
      border: var(--mica-line-width) solid var(--mica-line);
      border-radius: var(--mica-radius-lg);
      background: var(--mica-raised);
      box-shadow: var(--mica-shadow-popover);
      cursor: pointer;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    /* On a narrow canvas, such as a phone's, the toolbar spans the bottom:
       the map sits above it. */
    @container (max-width: 30rem) {
      .mica-canvas-minimap {
        bottom: calc(var(--mica-space-4) * 2 + var(--mica-control-sm) + 10px);
      }
    }
    .mica-canvas-minimap.dragging {
      cursor: grabbing;
    }
    svg {
      display: block;
    }
    .frame {
      fill: color-mix(in srgb, var(--hue) 45%, transparent);
    }
    .item {
      fill: var(--mica-gray-8);
    }
    .item.tinted {
      fill: color-mix(in srgb, var(--hue) 80%, transparent);
    }
    .view {
      fill: none;
      stroke: var(--mica-app-accent);
      stroke-width: var(--mica-line-width-strong);
    }
  }
</style>
