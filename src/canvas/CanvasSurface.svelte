<script lang="ts" module>
  /** The words a CanvasSurface says of its own. Pass any of them in `labels`. */
  export interface CanvasSurfaceLabels {
    /** How to move around from the keyboard, read when the surface is focused. */
    help: string;
    /** Said after the zoom changes from the keyboard, given the zoom ("50%"). */
    zoomed: (percent: string) => string;
  }
</script>

<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { SvelteMap } from "svelte/reactivity";
  import "../utils/visually-hidden.css";
  import { withLabels } from "../utils/locale";
  import { setCanvas, type Canvas, type CanvasEntry } from "./context";
  import {
    boundsOf,
    clamp,
    fitView,
    grow,
    toCanvas as pointAt,
    viewRect,
    zoomAt,
    type CanvasPoint,
    type CanvasRect,
    type CanvasView,
  } from "./geometry";

  type Props = Omit<HTMLAttributes<HTMLDivElement>, "class" | "children"> & {
    /** Name of the canvas, for screen readers ("Project canvas"). */
    label: string;
    /** The canvas x at the view's left edge: `bind:x` to keep or set where it looks. */
    x?: number;
    /** The canvas y at the view's top edge: `bind:y`. */
    y?: number;
    /** The zoom, 1 being 100%: `bind:scale`. */
    scale?: number;
    /** The least zoom. Default 0.1. */
    min?: number;
    /** The most zoom. Default 4. */
    max?: number;
    /** Canvas units between the ground's dots. Default 16. */
    grid?: number;
    /** Draws the dotted ground. Default true. */
    dots?: boolean;
    /**
     * What a mouse wheel does: "pan" scrolls the view (Shift for sideways)
     * and Ctrl or ⌘ zooms; "zoom" zooms and Shift scrolls. A trackpad's
     * pinch always zooms. Default "pan".
     */
    wheel?: "pan" | "zoom";
    /** Fits everything in view once the surface has a size. */
    fitOnMount?: boolean;
    /** What sits on the canvas: CanvasItems, or anything placed in canvas units. */
    children?: Snippet;
    /** What stays put on screen above the canvas, such as zoom buttons; place it yourself. */
    overlay?: Snippet;
    /**
     * Its own words, for another language; each one left out stays English.
     * `zoomed`: (percent) => `Zoom ${percent}`.
     */
    labels?: Partial<CanvasSurfaceLabels>;
    class?: ClassValue;
    /** The root element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    label,
    x = $bindable(0),
    y = $bindable(0),
    scale = $bindable(1),
    min = 0.1,
    max = 4,
    grid = 16,
    dots = true,
    wheel = "pan",
    fitOnMount = false,
    children,
    overlay,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<CanvasSurfaceLabels>(
      {
        help: "Arrow keys move the view, Shift and arrows move it further. Plus and minus zoom, 0 goes to 100%, F fits everything.",
        zoomed: (percent) => `Zoom ${percent}`,
      },
      labels,
    ),
  );

  const view = $derived<CanvasView>({ x, y, scale });
  let size = $state({ width: 0, height: 0 });
  const items = new SvelteMap<string, CanvasEntry>();
  /** Until the surface has a size (and on the server) everything counts as on screen. */
  const everywhere = { x: -1e9, y: -1e9, width: 2e9, height: 2e9 };
  const visible = $derived(
    size.width ? grow(viewRect(view, size), 160 / scale) : everywhere,
  );

  const fix = (s: number) => clamp(s, min, Math.max(min, max));
  function setView(next: CanvasView) {
    x = next.x;
    y = next.y;
    scale = next.scale;
  }

  /** A client point as a point in the surface, from its top-left. */
  function local(clientX: number, clientY: number): CanvasPoint {
    const box = ref?.getBoundingClientRect();
    return { x: clientX - (box?.left ?? 0), y: clientY - (box?.top ?? 0) };
  }
  const center = () => ({ x: size.width / 2, y: size.height / 2 });

  /** A point on the screen (clientX, clientY) as a canvas point. */
  export function toCanvas(clientX: number, clientY: number): CanvasPoint {
    return pointAt(view, local(clientX, clientY));
  }

  /** Zooms to `scale`, keeping `at` (a point in the surface) still; default the center. */
  export function zoomTo(next: number, at: CanvasPoint = center()) {
    setView(zoomAt(view, fix(next), at));
  }

  /** Moves the view so `point` sits at the center. */
  export function panTo(point: CanvasPoint) {
    setView({
      x: point.x - size.width / 2 / scale,
      y: point.y - size.height / 2 / scale,
      scale,
    });
  }

  /** Moves the view the least it takes to show all of `rect`. */
  export function reveal(rect: CanvasRect) {
    if (!size.width) return;
    const shown = viewRect(view, size);
    const pad = 24 / scale;
    const along = (at: number, length: number, from: number, room: number) =>
      at - pad < from || length + pad * 2 > room
        ? at - pad
        : at + length + pad > from + room
          ? at + length + pad - room
          : from;
    setView({
      x: along(rect.x, rect.width, shown.x, shown.width),
      y: along(rect.y, rect.height, shown.y, shown.height),
      scale,
    });
  }

  /** Fits `rect`, or every item when left out, in the view. */
  export function fit(rect?: CanvasRect) {
    const bounds = rect ?? boundsOf([...items.values()].map((i) => i.rect));
    if (!bounds || !size.width) return;
    setView(fitView(bounds, size, { min: fix(0), max: fix(1) }));
  }

  setCanvas({
    get view() {
      return view;
    },
    get size() {
      return size;
    },
    get visible() {
      return visible;
    },
    items,
    register(id, entry) {
      items.set(id, entry);
      return () => {
        if (items.get(id) === entry) items.delete(id);
      };
    },
    panTo,
    reveal,
    zoomTo,
    fit,
    toCanvas,
  } satisfies Canvas);

  // Pointers: a drag on the ground pans, the middle button pans anywhere,
  // one finger pans and two pinch.
  const pointers = new Map<number, CanvasPoint>();
  let pan = $state<{ from: CanvasPoint; view: CanvasView } | null>(null);
  let pinch: { view: CanvasView; mid: CanvasPoint; distance: number } | null =
    null;

  /** True when the press is on something matching `selector`. */
  const on = (target: EventTarget | null, selector: string) =>
    target instanceof Element && !!target.closest(selector);

  function startPan() {
    const [at] = pointers.values();
    pan = at ? { from: at, view } : null;
  }

  function startPinch() {
    const [a, b] = [...pointers.values()];
    pan = null;
    pinch = {
      view,
      mid: { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 },
      distance: Math.max(1, Math.hypot(a!.x - b!.x, a!.y - b!.y)),
    };
  }

  function down(event: PointerEvent) {
    const touch = event.pointerType === "touch";
    // What the overlay holds is its own; an item takes a mouse press, while
    // a finger on it pans until a long press picks it up.
    if (on(event.target, ".mica-canvas-surface-overlay > *")) return;
    if (!touch && event.button !== 1 && on(event.target, ".mica-canvas-item"))
      return;
    if (!touch) {
      if (event.button === 1) event.preventDefault();
      else if (event.button !== 0) return;
    }
    pointers.set(event.pointerId, local(event.clientX, event.clientY));
    ref?.setPointerCapture?.(event.pointerId);
    if (pointers.size === 2) startPinch();
    else if (pointers.size === 1) startPan();
  }

  function move(event: PointerEvent) {
    if (!pointers.has(event.pointerId)) return;
    const at = local(event.clientX, event.clientY);
    pointers.set(event.pointerId, at);
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const mid = { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 };
      const distance = Math.hypot(a!.x - b!.x, a!.y - b!.y);
      const next = fix((pinch.view.scale * distance) / pinch.distance);
      const anchor = pointAt(pinch.view, pinch.mid);
      setView({
        x: anchor.x - mid.x / next,
        y: anchor.y - mid.y / next,
        scale: next,
      });
    } else if (pan) {
      setView({
        x: pan.view.x - (at.x - pan.from.x) / pan.view.scale,
        y: pan.view.y - (at.y - pan.from.y) / pan.view.scale,
        scale: pan.view.scale,
      });
    }
  }

  function up(event: PointerEvent) {
    if (!pointers.delete(event.pointerId)) return;
    pinch = null;
    // The finger left on the glass carries on panning.
    if (pointers.size === 1) startPan();
    else if (pointers.size === 0) pan = null;
  }

  function wheeled(event: WheelEvent) {
    event.preventDefault();
    const unit =
      event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size.height : 1;
    let dx = event.deltaX * unit;
    let dy = event.deltaY * unit;
    // A trackpad's pinch comes as a wheel with Ctrl held.
    if (
      event.ctrlKey ||
      event.metaKey ||
      (wheel === "zoom" && !event.shiftKey)
    ) {
      // Pinches send small steps, mouse wheels large ones.
      const rate = Math.abs(dy) < 50 ? 0.01 : 0.002;
      zoomTo(scale * Math.exp(-dy * rate), local(event.clientX, event.clientY));
      return;
    }
    if (event.shiftKey && !dx) [dx, dy] = [dy, 0];
    setView({ x: x + dx / scale, y: y + dy / scale, scale });
  }

  // Safari sends a trackpad's pinch as gesture events.
  type Gesture = Event & { scale: number; clientX: number; clientY: number };
  let gesture = 1;
  function gestureStart(event: Event) {
    event.preventDefault();
    gesture = scale;
  }
  function gestureChange(event: Event) {
    const g = event as Gesture;
    event.preventDefault();
    zoomTo(gesture * g.scale, local(g.clientX, g.clientY));
  }

  let said = $state("");
  const typing = (target: EventTarget | null) =>
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey) return;
    if (event.altKey || typing(event.target)) return;
    const far = (event.shiftKey ? 240 : 48) / scale;
    const arrows: Record<string, [number, number]> = {
      ArrowLeft: [-far, 0],
      ArrowRight: [far, 0],
      ArrowUp: [0, -far],
      ArrowDown: [0, far],
    };
    const by = arrows[event.key];
    // Arrows move the view only from the ground; an item uses its own.
    if (by && event.target === ref) {
      setView({ x: x + by[0], y: y + by[1], scale });
    } else if (event.key === "+" || event.key === "=") {
      zoomTo(scale * 1.25);
    } else if (event.key === "-" || event.key === "_") {
      zoomTo(scale / 1.25);
    } else if (event.key === "0") {
      zoomTo(1);
    } else if (event.key === "f" || event.key === "F") {
      fit();
    } else return;
    event.preventDefault();
    if (!by) said = words.zoomed(`${Math.round(scale * 100)}%`);
  }

  onMount(() => {
    const root = ref!;
    let fitted = !fitOnMount;
    const observer = new ResizeObserver(() => {
      size = { width: root.clientWidth, height: root.clientHeight };
      if (!fitted && size.width) {
        fitted = true;
        fit();
      }
    });
    observer.observe(root);
    root.addEventListener("wheel", wheeled, { passive: false });
    root.addEventListener("gesturestart", gestureStart);
    root.addEventListener("gesturechange", gestureChange);
    return () => {
      observer.disconnect();
      root.removeEventListener("wheel", wheeled);
      root.removeEventListener("gesturestart", gestureStart);
      root.removeEventListener("gesturechange", gestureChange);
    };
  });

  /** Screen pixels between dots: the grid, doubled until they aren't crowded. */
  const gap = $derived.by(() => {
    let g = grid * scale;
    if (!(g > 0)) return 0;
    while (g < 12) g *= 2;
    return g;
  });
  const uid = $props.id();
</script>

<!-- The ground takes focus so its keys work: a focusable group, like a map. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div
  aria-describedby="{uid}-help"
  {...rest}
  bind:this={ref}
  role="group"
  aria-roledescription="canvas"
  aria-label={label}
  tabindex="0"
  class={["mica-canvas-surface", className]}
  class:dotted={dots && gap > 0}
  class:panning={!!pan}
  style:--gap="{gap}px"
  style:--gap-x="{gap ? ((-x * scale) % gap) - gap / 2 : 0}px"
  style:--gap-y="{gap ? ((-y * scale) % gap) - gap / 2 : 0}px"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onkeydown={keydown}
>
  <div
    class="mica-canvas-surface-world"
    style:transform="scale({scale}) translate({-x}px, {-y}px)"
    style:--mica-canvas-zoom={scale}
  >
    {@render children?.()}
  </div>
  {#if overlay}
    <div class="mica-canvas-surface-overlay">{@render overlay()}</div>
  {/if}
  <p id="{uid}-help" class="mica-visually-hidden">{words.help}</p>
  <p class="mica-visually-hidden" aria-live="polite">{said}</p>
</div>

<style>
  @layer mica {
    .mica-canvas-surface {
      position: relative;
      min-height: 0;
      overflow: hidden;
      overscroll-behavior: contain;
      /* Every touch is the canvas's: one finger pans, two pinch. */
      touch-action: none;
      background-color: var(--mica-canvas-ground);
      color: var(--mica-text);
      outline: none;
    }
    .mica-canvas-surface.dotted {
      background-image: radial-gradient(
        circle,
        var(--mica-canvas-dot) var(--mica-canvas-dot-size),
        transparent calc(var(--mica-canvas-dot-size) + 0.5px)
      );
      background-size: var(--gap) var(--gap);
      background-position: var(--gap-x) var(--gap-y);
    }
    .mica-canvas-surface:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: -2px;
    }
    .mica-canvas-surface.panning {
      cursor: grabbing;
    }
    .mica-canvas-surface-world {
      position: absolute;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      transform-origin: 0 0;
    }
    .mica-canvas-surface-overlay {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }
    .mica-canvas-surface-overlay > :global(*) {
      pointer-events: auto;
    }
  }
</style>
