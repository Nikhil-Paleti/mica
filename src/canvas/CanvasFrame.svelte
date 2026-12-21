<script lang="ts" module>
  /** The words a CanvasFrame says of its own. Pass any of them in `labels`. */
  export interface CanvasFrameLabels {
    /** Read after its name: how many items sit in it ("4 items"). */
    count: (count: number) => string;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import { withLabels } from "../utils/locale";
  import CanvasItem, { type CanvasItemState } from "./CanvasItem.svelte";
  import { getCanvas } from "./context";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id" | "color"
  > & {
    /** A stable id, unique among the items: what `selected` and `onmove` use. */
    id: string;
    /** Its name, shown in its header ("Cabinets"). */
    label: string;
    /** Left edge, in canvas units. */
    x: number;
    /** Top edge, in canvas units. */
    y: number;
    /** Width, in canvas units. */
    width: number;
    /** Height, in canvas units. */
    height: number;
    /** A label hue, a state (ok, warn, danger, info) or any CSS color: its wash, line and dot. Default gray. */
    color?: string;
    /** The number in its header. Default: how many items sit in it (frames inside left out). */
    count?: number;
    /** Shows handles to resize it when selected alone, as an item's. Default true. */
    resizable?: boolean;
    /** The least width and height a resize leaves, in canvas units. Default 160 by 96. */
    minWidth?: number;
    minHeight?: number;
    /** A double click on its header, or Enter, such as to rename it. */
    onopen?: (id: string) => void;
    /** More in the frame, under its header, such as "3 more done". */
    children?: Snippet<[CanvasItemState]>;
    /** Its own words, for another language. `count`: (n) => "1 item" or `${n} items`. */
    labels?: Partial<CanvasFrameLabels>;
    class?: ClassValue;
    /** The frame's element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    id,
    label,
    x,
    y,
    width,
    height,
    color = "gray",
    count,
    resizable = true,
    minWidth = 160,
    minHeight = 96,
    onopen,
    children,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<CanvasFrameLabels>(
      { count: (n) => (n === 1 ? "1 item" : `${n} items`) },
      labels,
    ),
  );
  const canvas = getCanvas();
  const shades = $derived(colorShades(color));
  const held = $derived(
    count ??
      canvas?.within(id).filter((key) => !canvas.frames.has(key)).length ??
      0,
  );

  $effect(() =>
    canvas?.registerFrame(id, {
      get color() {
        return shades.fill;
      },
    }),
  );
</script>

<!-- A layer of its own, under the connectors and the items. -->
<div class="mica-canvas-frame-layer" style:--hue={shades.fill}>
  <CanvasItem
    {...rest}
    bind:ref
    class={["mica-canvas-frame", className]}
    {id}
    label="{label}, {words.count(held)}"
    {x}
    {y}
    {width}
    {height}
    {resizable}
    {minWidth}
    {minHeight}
    connectable={false}
    {onopen}
    children={content}
  />
</div>

{#snippet content(state: CanvasItemState)}
  <div class="mica-canvas-frame-head mica-canvas-readable">
    <span class="mica-canvas-frame-dot"></span>
    <span class="mica-canvas-frame-name">{label}</span>
    <span class="mica-canvas-frame-count">{held}</span>
  </div>
  {@render children?.(state)}
{/snippet}

<style>
  @layer mica {
    .mica-canvas-frame-layer {
      position: absolute;
      top: 0;
      left: 0;
      z-index: -2;
    }
    /* Its body lets the pointer through to the ground, which pans and draws
     selection boxes; the header and handles take it. */
    .mica-canvas-frame-layer > :global(.mica-canvas-frame) {
      display: flex;
      flex-direction: column;
      border: calc(var(--mica-line-width) / var(--mica-canvas-zoom, 1)) solid
        color-mix(in srgb, var(--hue) 30%, transparent);
      border-radius: var(--mica-radius-2xl);
      background: color-mix(in srgb, var(--hue) 5%, transparent);
      pointer-events: none;
    }
    .mica-canvas-frame-layer > :global(.mica-canvas-frame.moving) {
      filter: none;
    }
    .mica-canvas-frame-layer :global(.mica-canvas-item-handle) {
      pointer-events: auto;
    }
    .mica-canvas-frame-head {
      display: flex;
      align-items: center;
      gap: 0.6em;
      min-width: 0;
      padding: 1em 1.2em 0.8em;
      color: var(--mica-text-3);
      font: var(--mica-type-small);
      white-space: nowrap;
      pointer-events: auto;
    }
    .mica-canvas-frame-dot {
      flex: none;
      width: 0.6em;
      height: 0.6em;
      border-radius: var(--mica-radius-full);
      background: var(--hue);
    }
    .mica-canvas-frame-name {
      overflow: hidden;
      color: var(--mica-text);
      font-weight: var(--mica-weight-semibold);
      text-overflow: ellipsis;
    }
    .mica-canvas-frame-count {
      font-variant-numeric: tabular-nums;
    }
  }
</style>
