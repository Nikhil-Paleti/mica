<script lang="ts" module>
  /** What an item's content is told about it. */
  export interface CanvasItemState {
    /** The item is in the surface's selection. */
    selected: boolean;
    /** The item is being moved: a drag or the keys, not yet committed. */
    moving: boolean;
    /** The item is being resized, not yet committed. */
    resizing: boolean;
    /**
     * How much to show at this zoom: "full", "compact" (say, the title and
     * status), or "overview" (a block with its title, marked
     * `mica-canvas-readable` so it stays legible). "full" outside a surface.
     */
    detail: CanvasDetail;
  }

  /** A side or corner of an item, by compass point. */
  export type CanvasHandle = "n" | "ne" | "e" | "se" | "s" | "sw" | "w" | "nw";
</script>

<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { colorShades } from "../foundations/color";
  import { getCanvas } from "./context";
  import {
    type CanvasDetail,
    intersects,
    nearestIn,
    snapTo,
    type CanvasDirection,
    type CanvasSide,
    type CanvasRect,
  } from "./geometry";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id"
  > & {
    /** A stable id: what the surface's `selected` holds. */
    id: string;
    /** Name of the item, for screen readers: its title. */
    label: string;
    /** Left edge, in canvas units. */
    x: number;
    /** Top edge, in canvas units. */
    y: number;
    /** Width, in canvas units. */
    width: number;
    /** Height, in canvas units. Leave it out to fit the content. */
    height?: number;
    /**
     * Shows handles to resize the item when it is selected alone, and lets
     * Alt, Shift and the arrows resize it; the surface's `onresize` gets the
     * new box. Default false.
     */
    resizable?: boolean;
    /**
     * Shows the handles that draw a connector out of it, when the surface has
     * `onconnect`, and lets L start one. Default true.
     */
    connectable?: boolean;
    /**
     * A label hue, a state (ok, warn, danger, info) or any CSS color, as a
     * frame's `color`: a mica Card in the item takes a soft wash and edge in
     * it, and the minimap draws the item in it. Content of your own can use
     * `--mica-canvas-tint` and `--mica-canvas-tint-soft`.
     */
    tint?: string;
    /** The least width and height a resize leaves, in canvas units. Default 48 by 32. */
    minWidth?: number;
    minHeight?: number;
    /** A double click, or Enter, on the item. */
    onopen?: (id: string) => void;
    /** What the item shows: its content fills the item's box. */
    children?: Snippet<[CanvasItemState]>;
    class?: ClassValue;
    /** The item's element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    id,
    label,
    x,
    y,
    width,
    height,
    resizable = false,
    connectable = true,
    tint,
    minWidth = 48,
    minHeight = 32,
    onopen,
    children,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const canvas = getCanvas();
  const shades = $derived(tint ? colorShades(tint) : undefined);

  /** The content's own height, for an item with no `height`. */
  let measured = $state(0);
  /** A move under way that takes this item along. */
  const moved = $derived(
    canvas?.moving?.live && canvas.moving.ids.includes(id)
      ? canvas.moving
      : null,
  );
  /** A resize under way, drawn as a preview until it is committed. */
  let sizing = $state<CanvasRect | null>(null);
  /** Where the item is drawn: its place, plus a move or resize under way. */
  const rect = $derived(
    sizing ?? {
      x: x + (moved?.dx ?? 0),
      y: y + (moved?.dy ?? 0),
      width,
      height: height ?? measured,
    },
  );
  const selected = $derived(canvas?.selected.includes(id) ?? false);
  const sizable = $derived(resizable && !!canvas?.resizable);
  const handles: CanvasHandle[] = ["n", "ne", "e", "se", "s", "sw", "w", "nw"];
  const sides: CanvasSide[] = ["top", "right", "bottom", "left"];
  /** A mouse is over the item, which shows its connect handles. */
  let hovered = $state(false);
  /**
   * The handles that draw a connector out, on an item hovered or selected
   * alone; not in the overview, where they would dwarf the item.
   */
  const linkable = $derived(
    connectable &&
      !!canvas?.connectable &&
      canvas.detail !== "overview" &&
      !canvas.linking &&
      !moved &&
      !sizing &&
      (hovered || (selected && canvas.selected.length === 1)),
  );
  const target = $derived(canvas?.linking?.to === id);

  function pressLink(event: PointerEvent, side: CanvasSide) {
    if (!canvas || (event.pointerType !== "touch" && event.button !== 0))
      return;
    // The handle's press is its own: no drag of the item, no pan.
    event.stopPropagation();
    event.preventDefault();
    canvas.link(id, side, event);
  }

  /** The box a handle dragged by (dx, dy) gives, kept to the least size. */
  function stretch(
    from: CanvasRect,
    handle: CanvasHandle,
    dx: number,
    dy: number,
    free: boolean,
  ): CanvasRect {
    const grid = canvas && canvas.snap && !free ? canvas.grid : 0;
    let left = from.x;
    let top = from.y;
    let right = from.x + from.width;
    let bottom = from.y + from.height;
    if (handle.includes("w"))
      left = Math.min(snapTo(left + dx, grid), right - minWidth);
    if (handle.includes("e"))
      right = Math.max(snapTo(right + dx, grid), left + minWidth);
    if (handle.includes("n"))
      top = Math.min(snapTo(top + dy, grid), bottom - minHeight);
    if (handle.includes("s"))
      bottom = Math.max(snapTo(bottom + dy, grid), top + minHeight);
    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  let resize: {
    handle: CanvasHandle;
    from: CanvasRect;
    start: { x: number; y: number };
    pointerId?: number;
  } | null = null;

  function pressHandle(event: PointerEvent, handle: CanvasHandle) {
    if (!canvas || (event.pointerType !== "touch" && event.button !== 0))
      return;
    // The handle's press is its own: no drag of the item, no pan.
    event.stopPropagation();
    event.preventDefault();
    resize = {
      handle,
      from: rect,
      start: canvas.toCanvas(event.clientX, event.clientY),
      pointerId: event.pointerId,
    };
    sizing = rect;
    window.addEventListener("pointermove", followHandle);
    window.addEventListener("pointerup", releaseHandle);
    window.addEventListener("pointercancel", endResize);
  }

  function followHandle(event: PointerEvent) {
    if (!resize || !canvas || event.pointerId !== resize.pointerId) return;
    const at = canvas.toCanvas(event.clientX, event.clientY);
    sizing = stretch(
      resize.from,
      resize.handle,
      at.x - resize.start.x,
      at.y - resize.start.y,
      event.altKey,
    );
  }

  /** Ends a resize without committing it. */
  function endResize() {
    window.removeEventListener("pointermove", followHandle);
    window.removeEventListener("pointerup", releaseHandle);
    window.removeEventListener("pointercancel", endResize);
    window.removeEventListener("keyup", shiftUp);
    const was = sizing;
    sizing = null;
    resize = null;
    return was;
  }

  /** Commits a resize: one call for a drag or a run of key presses. */
  function commit(to: CanvasRect | null) {
    const was = { x, y, width, height: height ?? measured };
    if (!to || !canvas) return;
    if (
      to.x !== was.x ||
      to.y !== was.y ||
      to.width !== was.width ||
      to.height !== was.height
    )
      canvas.resize(id, to);
  }

  function releaseHandle() {
    commit(endResize());
  }

  function shiftUp(event: KeyboardEvent) {
    if (event.key === "Shift") commit(endResize());
  }

  onMount(() => () => endResize());
  let focused = $state(false);
  /**
   * The item was just pressed, so the focus that follows comes from the
   * pointer: it is already on screen under it, and the view stays put.
   */
  let pressed = false;
  // Off screen, only the box stays: its content isn't drawn.
  const shown = $derived(
    !canvas || focused || intersects(rect, canvas.visible),
  );

  $effect(() => {
    if (!canvas) return;
    return canvas.register(id, {
      get rect() {
        return rect;
      },
      get element() {
        return ref;
      },
      get tint() {
        return shades?.fill;
      },
    });
  });

  onMount(() => {
    if (height !== undefined || !ref) return;
    const box = ref;
    const observer = new ResizeObserver(() => {
      // An item off screen keeps the height it had.
      if (shown) measured = box.offsetHeight;
    });
    observer.observe(box);
    return () => observer.disconnect();
  });

  const directions: Record<string, CanvasDirection> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };

  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.target !== ref || !canvas) return;
    // While the keys draw a connector, the surface takes them.
    if (canvas.linking?.keys) return;
    const plain = !event.shiftKey && !event.altKey;
    const direction = directions[event.key];
    const modified = event.metaKey || event.ctrlKey;
    if (event.key === "Escape" && sizing) {
      endResize();
    } else if (direction && event.shiftKey && event.altKey && !modified) {
      // Alt, Shift and the arrows move the right and bottom edges.
      if (!sizable) return;
      const step = canvas.grid > 0 ? canvas.grid : 8;
      if (!sizing) {
        sizing = rect;
        resize = { handle: "se", from: rect, start: { x: 0, y: 0 } };
        window.addEventListener("keyup", shiftUp);
      }
      const r = sizing;
      sizing = {
        ...r,
        width: Math.max(
          minWidth,
          r.width +
            (direction === "right" ? step : direction === "left" ? -step : 0),
        ),
        height: Math.max(
          minHeight,
          r.height +
            (direction === "down" ? step : direction === "up" ? -step : 0),
        ),
      };
    } else if (direction && event.shiftKey && !event.altKey && !modified) {
      const step = canvas.grid > 0 ? canvas.grid : 8;
      const [dx, dy] = {
        up: [0, -step],
        down: [0, step],
        left: [-step, 0],
        right: [step, 0],
      }[direction];
      if (!canvas.nudge(id, dx!, dy!)) return;
      canvas.reveal(rect);
    } else if (direction && plain && !modified) {
      // Arrows go from item to item; frames are reached with Tab.
      const others = [...canvas.items]
        .filter(([key]) => key !== id && !canvas.frames.has(key))
        .map(([key, entry]) => [key, entry.rect] as const);
      const next = nearestIn(rect, direction, others);
      canvas.items.get(next ?? "")?.element?.focus();
    } else if ((event.key === "l" || event.key === "L") && plain && !modified) {
      if (!connectable || !canvas.linkByKeys(id)) return;
    } else if (event.key === "Enter" && plain) {
      onopen?.(id);
    } else if (event.key === " " && !event.altKey) {
      canvas.select([id], "toggle");
    } else return;
    event.preventDefault();
  }

  function click(event: MouseEvent) {
    canvas?.select([id], event.shiftKey ? "toggle" : "only");
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-canvas-item", className]}
  class:selected
  class:moving={!!moved}
  class:resizing={!!sizing}
  class:link-target={target}
  class:tinted={!!shades}
  style:--mica-canvas-tint={shades?.fill}
  style:--mica-canvas-tint-soft={shades?.soft}
  data-id={id}
  data-detail={canvas?.detail ?? "full"}
  role="button"
  tabindex="0"
  aria-label={label}
  aria-pressed={selected}
  style:left="{rect.x}px"
  style:top="{rect.y}px"
  style:width="{rect.width}px"
  style:height={sizing
    ? `${sizing.height}px`
    : height !== undefined
      ? `${height}px`
      : shown
        ? undefined
        : `${measured}px`}
  onpointerdown={(event) => {
    pressed = true;
    canvas?.grab(id, event);
  }}
  onpointerenter={(event) => {
    if (event.pointerType === "mouse") hovered = true;
  }}
  onpointerleave={() => (hovered = false)}
  onclick={click}
  ondblclick={() => onopen?.(id)}
  onkeydown={keydown}
  onfocus={() => {
    focused = true;
    // Only focus from the keyboard brings the item into view.
    if (!pressed) canvas?.reveal(rect);
    pressed = false;
  }}
  onblur={() => {
    focused = false;
    pressed = false;
    if (sizing && !resize?.pointerId) commit(endResize());
  }}
>
  {#if shown}
    {@render children?.({
      selected,
      moving: !!moved,
      resizing: !!sizing,
      detail: canvas?.detail ?? "full",
    })}
    {#if sizable && selected && canvas?.selected.length === 1}
      {#each handles as handle (handle)}
        <span
          class="mica-canvas-item-handle"
          data-handle={handle}
          aria-hidden="true"
          onpointerdown={(event) => pressHandle(event, handle)}
        ></span>
      {/each}
    {/if}
    {#if linkable}
      {#each sides as side (side)}
        <span
          class="mica-canvas-item-link"
          data-side={side}
          aria-hidden="true"
          onpointerdown={(event) => pressLink(event, side)}
        ></span>
      {/each}
    {/if}
  {/if}
</div>

<style>
  @layer mica {
    .mica-canvas-item {
      position: absolute;
      box-sizing: border-box;
      border-radius: var(--mica-shape-medium);
      outline: none;
      cursor: default;
      user-select: none;
      -webkit-user-select: none;
    }
    /* A mica Card in the item fills the height the item is given or resized
     to; with none, it fits its content. */
    .mica-canvas-item > :global(.mica-card) {
      box-sizing: border-box;
      height: 100%;
    }
    /* A mica Card in the item is a Material elevated card: surface
     container low, elevation 1, corner medium, no edge. The item's ring
     marks the selection; done (muted) work keeps the Card's flat look. */
    .mica-canvas-item > :global(.mica-card:not(.muted)) {
      border-color: transparent;
      border-radius: var(--mica-shape-medium);
      background: var(--mica-surface-container-low);
      box-shadow: var(--mica-elevation-1);
    }
    /* A tint washes the card and colors its edge, as a frame's color does:
     half its label container over the card's, so it stays a quiet wash. */
    .mica-canvas-item.tinted > :global(.mica-card) {
      border-color: color-mix(
        in srgb,
        var(--mica-canvas-tint) 40%,
        transparent
      );
      background: color-mix(
        in srgb,
        var(--mica-canvas-tint-soft) 50%,
        var(--mica-surface-container-low)
      );
    }
    /* Rings stay the same width on screen at any zoom. */
    /* Selected items sit above the rest, and moving ones above those. */
    .mica-canvas-item.selected {
      z-index: 1;
      box-shadow: 0 0 0 calc(2px / var(--mica-canvas-zoom, 1))
        var(--mica-primary);
    }
    .mica-canvas-item.moving {
      z-index: 2;
      filter: drop-shadow(var(--mica-canvas-lift));
    }
    /* Handles keep their size on screen; bigger to the touch. */
    .mica-canvas-item-handle {
      --size: calc(var(--mica-canvas-handle) / var(--mica-canvas-zoom, 1));
      position: absolute;
      z-index: 2;
      width: var(--size);
      height: var(--size);
      box-sizing: border-box;
      border: calc(var(--mica-line-width-strong) / var(--mica-canvas-zoom, 1))
        solid var(--mica-primary);
      border-radius: var(--mica-shape-full);
      background: var(--mica-surface);
      touch-action: none;
    }
    .mica-canvas-item-handle[data-handle*="n"] {
      top: calc(var(--size) / -2);
    }
    .mica-canvas-item-handle[data-handle*="s"] {
      bottom: calc(var(--size) / -2);
    }
    .mica-canvas-item-handle[data-handle*="w"] {
      left: calc(var(--size) / -2);
    }
    .mica-canvas-item-handle[data-handle*="e"] {
      right: calc(var(--size) / -2);
    }
    .mica-canvas-item-handle[data-handle="n"],
    .mica-canvas-item-handle[data-handle="s"] {
      left: calc(50% - var(--size) / 2);
      cursor: ns-resize;
    }
    .mica-canvas-item-handle[data-handle="e"],
    .mica-canvas-item-handle[data-handle="w"] {
      top: calc(50% - var(--size) / 2);
      cursor: ew-resize;
    }
    .mica-canvas-item-handle[data-handle="nw"],
    .mica-canvas-item-handle[data-handle="se"] {
      cursor: nwse-resize;
    }
    .mica-canvas-item-handle[data-handle="ne"],
    .mica-canvas-item-handle[data-handle="sw"] {
      cursor: nesw-resize;
    }
    @media (pointer: coarse) {
      .mica-canvas-item-handle {
        --size: calc(
          var(--mica-canvas-handle) * 2 / var(--mica-canvas-zoom, 1)
        );
      }
    }
    /* The item a connector being drawn would join. */
    .mica-canvas-item.link-target {
      z-index: 1;
      box-shadow: 0 0 0 calc(2px / var(--mica-canvas-zoom, 1))
        var(--mica-primary);
    }
    /* Connect handles sit out from each side's middle, clear of the resize
     handles, and keep their size on screen. */
    .mica-canvas-item-link {
      --size: calc(
        var(--mica-canvas-handle) * 1.5 / var(--mica-canvas-zoom, 1)
      );
      --out: calc(-1 * var(--size) - 10px / var(--mica-canvas-zoom, 1));
      position: absolute;
      z-index: 2;
      width: var(--size);
      height: var(--size);
      box-sizing: border-box;
      border: calc(var(--mica-line-width-strong) / var(--mica-canvas-zoom, 1))
        solid var(--mica-primary);
      border-radius: var(--mica-shape-full);
      background: var(--mica-primary-container);
      cursor: crosshair;
      touch-action: none;
    }
    .mica-canvas-item-link:hover {
      background: var(--mica-primary);
    }
    .mica-canvas-item-link[data-side="top"] {
      top: var(--out);
      left: calc(50% - var(--size) / 2);
    }
    .mica-canvas-item-link[data-side="bottom"] {
      bottom: var(--out);
      left: calc(50% - var(--size) / 2);
    }
    .mica-canvas-item-link[data-side="left"] {
      left: var(--out);
      top: calc(50% - var(--size) / 2);
    }
    .mica-canvas-item-link[data-side="right"] {
      right: var(--out);
      top: calc(50% - var(--size) / 2);
    }
    @media (pointer: coarse) {
      .mica-canvas-item-link {
        --size: calc(
          var(--mica-canvas-handle) * 2.5 / var(--mica-canvas-zoom, 1)
        );
      }
    }
    .mica-canvas-item:focus-visible {
      outline: var(--mica-focus-outline);
      outline-width: calc(2px / var(--mica-canvas-zoom, 1));
      outline-offset: calc(3px / var(--mica-canvas-zoom, 1));
    }
  }
</style>
