<script lang="ts" module>
  import type { CanvasPoint, CanvasSide } from "./geometry";

  /** One end of a connector: an item's id, or a point in canvas units. */
  export type CanvasEnd = string | CanvasPoint;
</script>

<script lang="ts">
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import { getCanvas } from "./context";
  import {
    anchorOf,
    arrowAt,
    boundsOf,
    bowAround,
    crossings,
    curveBetween,
    curvePath,
    facingSides,
    grow,
    intersects,
    labelAt,
    type CanvasRect,
  } from "./geometry";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id"
  > & {
    /**
     * A stable id, which makes it selectable: click it, or Tab to it and
     * press Space, and the surface's `selected` holds it beside the items'
     * ids, so Delete reaches the surface's `ondelete`. Unique among the
     * items' and connectors' ids. Without one it is only drawn.
     */
    id?: string;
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
    /** "heavy" draws a thicker line and larger arrows, for links that matter more (a parent to its parts). Default "regular". */
    weight?: "regular" | "heavy";
    /**
     * Its color: a label hue, a state (ok, warn, danger, info) or any CSS
     * color, to tell kinds of links apart. Default the outline color;
     * selected, it takes the primary color.
     */
    color?: string;
    /**
     * False draws it only, even with an `id`: it can't be clicked, focused,
     * selected or deleted, and screen readers skip it. For links the app
     * keeps itself, such as a parent to its parts. Default true.
     */
    interactive?: boolean;
    /**
     * Words in a pill at its middle ("blocks"). Hidden in the overview,
     * when zoomed far out.
     */
    label?: string;
    /** A double click, or Enter, on a connector with an `id`. */
    onopen?: (id: string) => void;
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    id,
    from,
    to,
    fromSide = "auto",
    toSide = "auto",
    start = "none",
    end = "arrow",
    line = "solid",
    weight = "regular",
    color,
    interactive = true,
    label,
    onopen,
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

  /**
   * What a line could run through: the items but its ends, and the header
   * band along the top of each frame.
   */
  const others = $derived(
    canvas
      ? [...canvas.items].flatMap(([key, entry]) =>
          key === from || key === to
            ? []
            : canvas.frames.has(key)
              ? [{ ...entry.rect, height: Math.min(40, entry.rect.height) }]
              : [entry.rect],
        )
      : [],
  );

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
    const straight = curveBetween(
      sideA ? anchorOf(a, sideA) : a,
      sideA,
      sideB ? anchorOf(b, sideB) : b,
      sideB,
    );
    // Between two items on auto sides, a line that would run through items
    // between them bows over or under them (round them, top to bottom).
    if (
      !isItem(from) ||
      !isItem(to) ||
      fromSide !== "auto" ||
      toSide !== "auto"
    )
      return straight;
    const hits = crossings(straight, others);
    if (!hits) return straight;
    const sideways = facingA === "left" || facingA === "right";
    const ways: CanvasSide[] = sideways ? ["top", "bottom"] : ["left", "right"];
    let best = straight;
    let least = hits;
    for (const side of ways) {
      const bowed = bowAround(a, b, side, others);
      const n = crossings(bowed, others);
      if (n < least) [best, least] = [bowed, n];
    }
    return best;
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
  const arrow = $derived((weight === "heavy" ? 13 : 10) / Math.max(scale, 0.5));
  const detail = $derived(canvas?.detail ?? "full");
  /** Where the label sits: the middle, or near it, off any item. */
  const middle = $derived(
    curve &&
      label &&
      labelAt(curve, [
        ...others,
        ...[boxOf(from), boxOf(to)].filter((r) => r && r.width > 0),
      ] as CanvasRect[]),
  );
  const shades = $derived(color ? colorShades(color) : undefined);
  /** It takes the pointer and the keys: it has an id and is interactive. */
  const selectable = $derived(!!id && interactive);
  const selected = $derived(selectable && !!canvas?.selected.includes(id!));

  /** An end's name: its item's label, or "a point". */
  const nameOf = (at: CanvasEnd) =>
    (typeof at === "string" &&
      canvas?.items.get(at)?.element?.getAttribute("aria-label")) ||
    "a point";

  function click(event: MouseEvent) {
    if (selectable && id)
      canvas?.select([id], event.shiftKey ? "toggle" : "only");
  }

  function keydown(event: KeyboardEvent) {
    if (!selectable || !id || event.defaultPrevented || event.target !== ref)
      return;
    if (event.key === " " && !event.altKey) canvas?.select([id], "toggle");
    else if (event.key === "Enter" && !event.shiftKey && !event.altKey)
      onopen?.(id);
    else return;
    event.preventDefault();
  }
</script>

<!-- A connector with an id is a button, like an item; the line and its label take the pointer. -->
<!-- svelte-ignore a11y_no_static_element_interactions, a11y_no_noninteractive_tabindex -->
<div
  role={selectable ? "button" : undefined}
  tabindex={selectable ? 0 : undefined}
  aria-label={selectable
    ? label || `${nameOf(from)} to ${nameOf(to)}`
    : undefined}
  aria-pressed={selectable ? selected : undefined}
  aria-hidden={selectable ? undefined : "true"}
  {...rest}
  bind:this={ref}
  class={["mica-canvas-connector", className]}
  class:selectable
  class:selected
  class:colored={!!color}
  style:--line={shades?.fill}
  style:--line-text={shades?.text}
  data-id={id}
  data-line={line}
  data-weight={weight}
  data-detail={detail}
  onclick={click}
  ondblclick={() => selectable && id && onopen?.(id)}
  onkeydown={keydown}
  onfocus={() => selectable && box && canvas?.reveal(box)}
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
      {#if selectable}
        <path class="mica-canvas-connector-hit" d={curvePath(curve)} />
      {/if}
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
    /* The line goes under the items and the label over them, whatever order
       they come in, so a label wider than the gap between two items still
       reads. The root sets no z-index, which would keep the two together. */
    .mica-canvas-connector {
      position: absolute;
      top: 0;
      left: 0;
      color: var(--line, var(--mica-canvas-line));
      pointer-events: none;
    }
    .mica-canvas-connector-line {
      position: absolute;
      z-index: -1;
      overflow: visible;
    }
    .mica-canvas-connector:focus {
      outline: none;
    }
    /* A selectable connector takes the pointer on its line, made wider to
     hit, and on its label. */
    .mica-canvas-connector-hit {
      fill: none;
      stroke: transparent;
      stroke-width: calc(12px / var(--mica-canvas-zoom, 1));
      pointer-events: stroke;
      cursor: pointer;
    }
    .selectable .mica-canvas-connector-label {
      pointer-events: auto;
      cursor: pointer;
    }
    /* A colored connector's label takes its color too. */
    .colored .mica-canvas-connector-label {
      border-color: color-mix(in srgb, var(--line) 50%, transparent);
      color: var(--line-text);
    }
    .mica-canvas-connector.selected,
    .mica-canvas-connector:focus-visible {
      color: var(--mica-primary);
    }
    .mica-canvas-connector.selected .mica-canvas-connector-path,
    .mica-canvas-connector:focus-visible .mica-canvas-connector-path {
      stroke-width: calc(
        var(--mica-canvas-line-width) * 1.6 / var(--mica-canvas-zoom, 1)
      );
    }
    .mica-canvas-connector.selected .mica-canvas-connector-label,
    .mica-canvas-connector:focus-visible .mica-canvas-connector-label {
      border-color: var(--mica-primary);
      color: var(--mica-on-surface);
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
    [data-weight="heavy"] .mica-canvas-connector-path {
      stroke-width: calc(
        var(--mica-canvas-line-width) * 2 / var(--mica-canvas-zoom, 1)
      );
    }
    [data-weight="heavy"][data-line="dotted"] .mica-canvas-connector-path {
      stroke-width: calc(
        var(--mica-canvas-line-width) * 2.5 / var(--mica-canvas-zoom, 1)
      );
    }
    .mica-canvas-connector.selected[data-weight="heavy"]
      .mica-canvas-connector-path,
    .mica-canvas-connector[data-weight="heavy"]:focus-visible
      .mica-canvas-connector-path {
      stroke-width: calc(
        var(--mica-canvas-line-width) * 2.6 / var(--mica-canvas-zoom, 1)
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
      z-index: 1;
      translate: -50% -50%;
      max-width: 160px;
      overflow: hidden;
      padding: 2px var(--mica-space-2);
      border: var(--mica-line-width) solid transparent;
      border-radius: var(--mica-shape-small);
      background: var(--mica-surface-container-high);
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
</style>
