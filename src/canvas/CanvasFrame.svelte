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
    /**
     * Draws it as a lane: a dashed line and a gray wash, for a frame that
     * stands for a state, such as Done. Pair it with `onadd` and `hint`.
     */
    lane?: boolean;
    /** A few words in a dashed pill at the right of its header, such as what dropping in it does ("Sets Done"). */
    hint?: string;
    /**
     * Called with the ids of the items a move brings into it: let go with
     * their middle inside, having been outside. Moving the frame itself
     * doesn't count. A lane uses it to set what it stands for.
     */
    onadd?: (ids: string[]) => void;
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
    lane = false,
    hint,
    onadd,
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
        return lane ? "var(--mica-outline)" : shades.fill;
      },
      get onadd() {
        return onadd;
      },
    }),
  );
</script>

<!-- A layer of its own, under the connectors and the items. -->
<div class="mica-canvas-frame-layer" style:--hue={shades.fill}>
  <CanvasItem
    {...rest}
    bind:ref
    class={["mica-canvas-frame", lane && "lane", className]}
    {id}
    label="{label}, {words.count(held)}{hint ? `. ${hint}` : ''}"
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
  <!-- Its name grows to stay readable only in the overview, and then sits
   above the frame: inside, a bigger header would run under the cards near
   its top. -->
  <div
    class="mica-canvas-frame-head"
    class:mica-canvas-readable={state.detail === "overview"}
    class:above={state.detail === "overview"}
  >
    <span class="mica-canvas-frame-dot"></span>
    <span class="mica-canvas-frame-name">{label}</span>
    <span class="mica-canvas-frame-count">{held}</span>
    {#if hint}<span class="mica-canvas-frame-hint">{hint}</span>{/if}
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
      border-radius: var(--mica-shape-large);
      background: color-mix(
        in srgb,
        var(--hue) 6%,
        var(--mica-surface-container)
      );
      pointer-events: none;
    }
    /* A lane's line is drawn over its edge, so its box, and so its header,
     sits as a frame's does beside it. */
    .mica-canvas-frame-layer > :global(.mica-canvas-frame.lane) {
      border-color: transparent;
      background: var(--mica-surface-container-low);
    }
    .mica-canvas-frame-layer > :global(.mica-canvas-frame.lane)::before {
      content: "";
      position: absolute;
      inset: calc(-1 * var(--mica-line-width) / var(--mica-canvas-zoom, 1));
      border: calc(var(--mica-line-width-strong) / var(--mica-canvas-zoom, 1))
        dashed var(--mica-outline);
      border-radius: inherit;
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
      gap: 0.5em;
      min-width: 0;
      padding: 0.75em 1em 0.5em;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-title-medium);
      letter-spacing: var(--mica-tracking-title-medium);
      white-space: nowrap;
      pointer-events: auto;
    }
    .mica-canvas-frame-head.above {
      position: absolute;
      right: 0;
      bottom: 100%;
      left: 0;
      padding: 0 0.2em 0.4em;
    }
    /* Room for the name over a hint, which the lane's look already gives. */
    .above .mica-canvas-frame-hint {
      display: none;
    }
    .mica-canvas-frame-dot {
      flex: none;
      width: 0.5em;
      height: 0.5em;
      border-radius: var(--mica-shape-full);
      background: var(--hue);
    }
    .mica-canvas-frame-name {
      overflow: hidden;
      color: var(--mica-on-surface);
      text-overflow: ellipsis;
    }
    .mica-canvas-frame-count {
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      font-variant-numeric: tabular-nums;
    }
    /* The pill doesn't make the header taller than a frame's without one. */
    .mica-canvas-frame-hint {
      margin-block: calc(-0.25em - var(--mica-line-width));
      margin-left: auto;
      padding: 0.25em 0.75em;
      border: var(--mica-line-width) dashed var(--mica-outline);
      border-radius: var(--mica-shape-small);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
    }
  }
</style>
