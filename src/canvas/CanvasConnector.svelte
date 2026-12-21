<script lang="ts" module>
  import type { CanvasPoint, CanvasSide } from "./geometry";

  /** One end of a connector: an item's id, or a point in canvas units. */
  export type CanvasEnd = string | CanvasPoint;
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { getCanvas } from "./context";
  import {
    anchorOf,
    arrowAt,
    boundsOf,
    curveBetween,
    curvePath,
    facingSides,
    grow,
    intersects,
    pointOnCurve,
    type CanvasRect,
  } from "./geometry";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** Where it starts: a CanvasItem's id, or a point in canvas units. */
    from: CanvasEnd;
    /** Where it ends: a CanvasItem's id, or a point in canvas units. */
    to: CanvasEnd;
    /**
     * The side of the `from` item it leaves from. Default "auto": the side
     * facing the other end, picked again as items move.
     */
    fromSide?: CanvasSide | "auto";
    /** The side of the `to` item it arrives at. Default "auto". */
    toSide?: CanvasSide | "auto";
    /** What its start looks like: "none" or "arrow". Default "none". */
    start?: "none" | "arrow";
    /** What its end looks like: "arrow" or "none". Default "arrow". */
    end?: "none" | "arrow";
    /** The line: "solid", "dashed" or "dotted". Default "solid". */
    line?: "solid" | "dashed" | "dotted";
    /**
     * Words in a pill at its middle ("blocks"). Hidden in the overview,
     * when zoomed far out.
     */
    label?: string;
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    from,
    to,
    fromSide = "auto",
    toSide = "auto",
    start = "none",
    end = "arrow",
    line = "solid",
    label,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const canvas = getCanvas();
  const scale = $derived(canvas?.view.scale ?? 1);

  /** An end as a box: an item's box, as drawn now, or a point. */
  function boxOf(at: CanvasEnd): CanvasRect | undefined {
    if (typeof at !== "string") return { ...at, width: 0, height: 0 };
    return canvas?.items.get(at)?.rect;
  }
  const isItem = (at: CanvasEnd) => typeof at === "string";

  /** The curve, or undefined while an end's item isn't on the canvas. */
  const curve = $derived.by(() => {
    const a = boxOf(from);
    const b = boxOf(to);
    if (!a || !b) return undefined;
    const [facingA, facingB] = facingSides(a, b);
    const sideA = isItem(from)
      ? fromSide === "auto"
        ? facingA
        : fromSide
      : undefined;
    const sideB = isItem(to)
      ? toSide === "auto"
        ? facingB
        : toSide
      : undefined;
    return curveBetween(
      sideA ? anchorOf(a, sideA) : a,
      sideA,
      sideB ? anchorOf(b, sideB) : b,
      sideB,
    );
  });

  /** Where to draw: around the curve, with room for its arrows. */
  const box = $derived(
    curve &&
      grow(
        boundsOf(
          [curve.start, curve.c1, curve.c2, curve.end].map((p) => ({
            ...p,
            width: 0,
            height: 0,
          })),
        )!,
        16 / scale,
      ),
  );
  // Off screen it draws nothing.
  const shown = $derived(!!box && (!canvas || intersects(box, canvas.visible)));
  /** Arrows keep their size on screen, shrinking only when zoomed far out. */
  const arrow = $derived(10 / Math.max(scale, 0.5));
  const detail = $derived(canvas?.detail ?? "full");
  const middle = $derived(curve && pointOnCurve(curve, 0.5));
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-canvas-connector", className]}
  data-line={line}
  data-detail={detail}
  aria-hidden="true"
>
  {#if shown && curve && box}
    <svg
      class="mica-canvas-connector-line"
      style:left="{box.x}px"
      style:top="{box.y}px"
      width={box.width}
      height={box.height}
      viewBox="{box.x} {box.y} {box.width} {box.height}"
    >
      <path class="mica-canvas-connector-path" d={curvePath(curve)} />
      {#if start === "arrow"}
        <path
          class="mica-canvas-connector-arrow"
          d={arrowAt(curve, arrow, true)}
        />
      {/if}
      {#if end === "arrow"}
        <path class="mica-canvas-connector-arrow" d={arrowAt(curve, arrow)} />
      {/if}
    </svg>
    {#if label && middle && detail !== "overview"}
      <span
        class="mica-canvas-connector-label"
        style:left="{middle.x}px"
        style:top="{middle.y}px"
      >
        {label}
      </span>
    {/if}
  {/if}
</div>

<style>
  @layer mica {
    /* Under the items, whatever order they come in. */
    .mica-canvas-connector {
      position: absolute;
      top: 0;
      left: 0;
      z-index: -1;
      color: var(--mica-canvas-line);
      pointer-events: none;
    }
    .mica-canvas-connector-line {
      position: absolute;
      overflow: visible;
    }
    /* Lines keep their width and dashes on screen at any zoom. */
    .mica-canvas-connector-path {
      fill: none;
      stroke: currentColor;
      stroke-width: calc(
        var(--mica-canvas-line-width) / var(--mica-canvas-zoom, 1)
      );
      stroke-linecap: round;
    }
    [data-line="dashed"] .mica-canvas-connector-path {
      stroke-dasharray: calc(6px / var(--mica-canvas-zoom, 1))
        calc(5px / var(--mica-canvas-zoom, 1));
    }
    [data-line="dotted"] .mica-canvas-connector-path {
      stroke-dasharray: 0 calc(5px / var(--mica-canvas-zoom, 1));
      stroke-width: calc(
        var(--mica-canvas-line-width) * 1.5 / var(--mica-canvas-zoom, 1)
      );
    }
    .mica-canvas-connector-arrow {
      fill: currentColor;
      stroke: currentColor;
      stroke-width: calc(1px / var(--mica-canvas-zoom, 1));
      stroke-linejoin: round;
    }
    .mica-canvas-connector-label {
      position: absolute;
      translate: -50% -50%;
      max-width: 160px;
      overflow: hidden;
      padding: 1px var(--mica-space-2);
      border: var(--mica-line-width) solid var(--mica-line);
      border-radius: var(--mica-radius-full);
      background: var(--mica-raised);
      color: var(--mica-text-2);
      font: var(--mica-type-caption);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
