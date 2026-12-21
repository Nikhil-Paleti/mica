<script lang="ts" module>
  /** The words a CanvasSurface says of its own. Pass any of them in `labels`. */
  export interface CanvasSurfaceLabels {
    /** How to move around from the keyboard, read when the surface is focused. */
    help: string;
    /** Said after the zoom changes from the keyboard, given the zoom ("50%"). */
    zoomed: (percent: string) => string;
    /** Said after items move, given how many. */
    moved: (count: number) => string;
    /** Said after an item is resized. */
    resized: string;
    /** Read after `help` when the surface has `ondelete`. */
    deleteHelp: string;
    /** Said after Delete, given how many things were selected. */
    deleted: (count: number) => string;
  }

  /** Where an item moved to: its new top-left, in canvas units. */
  export interface CanvasMove {
    id: string;
    x: number;
    y: number;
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
    detailAt,
    intersects,
    snapTo,
    fitView,
    grow,
    toCanvas as pointAt,
    viewRect,
    zoomAt,
    type CanvasDetailLevels,
    type CanvasPoint,
    type CanvasRect,
    type CanvasView,
  } from "./geometry";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "onresize"
  > & {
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
    /**
     * The zooms at which items go compact, then to an overview, which their
     * content reads as `detail`. Default compact below 0.75, overview below 0.4.
     */
    levels?: Partial<CanvasDetailLevels>;
    /** Draws the dotted ground. Default true. */
    dots?: boolean;
    /**
     * What a mouse wheel does: "pan" scrolls the view (Shift for sideways)
     * and Ctrl or ⌘ zooms; "zoom" zooms and Shift scrolls. A trackpad's
     * pinch always zooms. Default "pan".
     */
    wheel?: "pan" | "zoom";
    /** The ids of the selected items: `bind:selected`. */
    selected?: string[];
    /**
     * What dragging the ground does with a mouse: "pan" moves the view and
     * Shift draws a selection box; "select" draws the box and the middle
     * button or the wheel moves the view. Default "pan".
     */
    ground?: "pan" | "select";
    /**
     * Makes items movable: drag one (a long press first on a touch screen),
     * or Shift and the arrow keys. The selected items move together. Called
     * once per drag, or once the keys are let go, with each item's new
     * top-left; the app moves them, so nothing changes until it does.
     */
    onmove?: (moves: CanvasMove[]) => void;
    /**
     * Makes items with `resizable` resizable: drag a handle of an item
     * selected alone, or Alt, Shift and the arrows. Called once per drag, or
     * once the keys are let go, with the item's new box.
     */
    onresize?: (id: string, rect: CanvasRect) => void;
    /**
     * Called with the selection's ids (items' and connectors') when Delete
     * or Backspace is pressed on the canvas; the app removes what it wants
     * to, and the selection is cleared.
     */
    ondelete?: (ids: string[]) => void;
    /** Moves and resizes snap to the grid; hold Alt while dragging to place freely. Default true. */
    snap?: boolean;
    /**
     * Makes the canvas a drop target for things dragged with the browser's own
     * drag and drop (`draggable="true"` and `dataTransfer` in `ondragstart`),
     * such as a list of things not yet placed. Called with the canvas point
     * dropped on and the drop event, to read its `dataTransfer`.
     */
    ondropat?: (point: CanvasPoint, event: DragEvent) => void;
    /** Whether what is being dragged can drop here; `dataTransfer.types` can be read. Default: anything. */
    canDrop?: (event: DragEvent) => boolean;
    /** Fits everything in view once the surface has a size. */
    fitOnMount?: boolean;
    /** What sits on the canvas: CanvasItems, or anything placed in canvas units. */
    children?: Snippet;
    /** What stays put on screen above the canvas, such as zoom buttons; place it yourself. */
    overlay?: Snippet;
    /**
     * Its own words, for another language; each one left out stays English.
     * `zoomed`: (percent) => `Zoom ${percent}`; `moved`: (count) => "Moved" or
     * `Moved ${count} items`; `resized`: "Resized".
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
    levels,
    dots = true,
    wheel = "pan",
    selected = $bindable([]),
    ground = "pan",
    onmove,
    onresize,
    ondelete,
    snap = true,
    ondropat,
    canDrop,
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
        help: "Arrow keys move the view, or go to the nearest item from an item. Space selects an item, Shift and arrows move it, Alt, Shift and arrows resize it, Enter opens it. Plus and minus zoom, 0 goes to 100%, F fits everything.",
        zoomed: (percent) => `Zoom ${percent}`,
        moved: (count) => (count === 1 ? "Moved" : `Moved ${count} items`),
        resized: "Resized",
        deleteHelp: "Delete removes what is selected.",
        deleted: (count) => (count === 1 ? "Deleted" : `Deleted ${count}`),
      },
      labels,
    ),
  );

  const view = $derived<CanvasView>({ x, y, scale });
  const detail = $derived(detailAt(scale, levels));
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
    get detail() {
      return detail;
    },
    get grid() {
      return grid;
    },
    get snap() {
      return snap;
    },
    get resizable() {
      return !!onresize;
    },
    resize(id, rect) {
      onresize?.(id, rect);
      said = words.resized;
    },
    items,
    register(id, entry) {
      items.set(id, entry);
      return () => {
        if (items.get(id) === entry) items.delete(id);
      };
    },
    get selected() {
      return selected;
    },
    select,
    get moving() {
      return moving;
    },
    grab,
    nudge,
    panTo,
    reveal,
    zoomTo,
    fit,
    toCanvas,
  } satisfies Canvas);

  /** Selects `ids` alone ("only"), adds them ("add"), or flips each ("toggle"). */
  export function select(
    ids: string[],
    how: "only" | "add" | "toggle" = "only",
  ) {
    if (how === "only") selected = [...new Set(ids)];
    else if (how === "add") selected = [...new Set([...selected, ...ids])];
    else
      selected = [
        ...selected.filter((s) => !ids.includes(s)),
        ...ids.filter((s) => !selected.includes(s)),
      ];
  }

  /** A move under way: the items, where each began, and how far they've gone. */
  type Moving = {
    ids: string[];
    from: Record<string, CanvasPoint>;
    dx: number;
    dy: number;
    live: boolean;
    keys: boolean;
    /** The grabbed item, which snaps to the grid; the rest keep their places around it. */
    lead: string;
    /** Where the pointer went down, on screen and in canvas units. */
    client?: CanvasPoint;
    start?: CanvasPoint;
    pointerId?: number;
    touch?: boolean;
    add?: boolean;
  };
  let moving = $state<Moving | null>(null);
  let hold: ReturnType<typeof setTimeout> | undefined;

  function begin(id: string, extra: Partial<Moving>): boolean {
    if (!onmove || moving || !items.has(id)) return false;
    const ids = selected.includes(id) ? [...selected] : [id];
    const from: Record<string, CanvasPoint> = {};
    for (const key of ids) {
      const r = items.get(key)?.rect;
      if (r) from[key] = { x: r.x, y: r.y };
    }
    moving = {
      ids,
      from,
      dx: 0,
      dy: 0,
      live: false,
      keys: false,
      lead: id,
      ...extra,
    };
    return true;
  }

  /** The drag is real: the grabbed item joins the selection, or becomes it. */
  function lift() {
    if (!moving) return;
    moving.live = true;
    if (!selected.includes(moving.lead))
      selected = moving.add ? [...selected, moving.lead] : [moving.lead];
  }

  /** Starts a pointer drag of an item (and the selection it is in). */
  export function grab(id: string, event: PointerEvent): boolean {
    const touch = event.pointerType === "touch";
    if (!touch && event.button !== 0) return false;
    const started = begin(id, {
      client: { x: event.clientX, y: event.clientY },
      start: toCanvas(event.clientX, event.clientY),
      pointerId: event.pointerId,
      touch,
      add: event.shiftKey,
    });
    if (!started) return false;
    // On touch a long press picks the item up; until then the finger pans.
    if (touch)
      hold = setTimeout(() => {
        if (!moving || moving.live) return;
        pointers.delete(event.pointerId);
        pan = null;
        pressed = null;
        lift();
      }, 350);
    window.addEventListener("pointermove", follow);
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", drop_);
    return true;
  }

  function follow(event: PointerEvent) {
    const m = moving;
    if (!m || m.keys || event.pointerId !== m.pointerId) return;
    if (!m.live) {
      const far = Math.hypot(
        event.clientX - m.client!.x,
        event.clientY - m.client!.y,
      );
      if (m.touch) {
        if (far > 8) drop_();
        return;
      }
      if (far < 4) return;
      lift();
    }
    // Near an edge, the view moves along.
    const box = ref?.getBoundingClientRect();
    if (box) {
      const edge = 24;
      const step = 8 / scale;
      const sx =
        event.clientX < box.left + edge
          ? -step
          : event.clientX > box.right - edge
            ? step
            : 0;
      const sy =
        event.clientY < box.top + edge
          ? -step
          : event.clientY > box.bottom - edge
            ? step
            : 0;
      if (sx || sy) setView({ x: x + sx, y: y + sy, scale });
    }
    const at = toCanvas(event.clientX, event.clientY);
    let dx = at.x - m.start!.x;
    let dy = at.y - m.start!.y;
    const lead = m.from[m.lead];
    if (snap && !event.altKey && lead) {
      dx = snapTo(lead.x + dx, grid) - lead.x;
      dy = snapTo(lead.y + dy, grid) - lead.y;
    }
    m.dx = dx;
    m.dy = dy;
  }

  /** Ends a move, without committing it. */
  function drop_() {
    clearTimeout(hold);
    window.removeEventListener("pointermove", follow);
    window.removeEventListener("pointerup", release);
    window.removeEventListener("pointercancel", drop_);
    window.removeEventListener("keyup", shiftUp);
    const was = moving;
    moving = null;
    return was;
  }

  /** Commits a move: one call for the whole drag or run of key presses. */
  function commit(m: Moving | null) {
    if (!m?.live || (!m.dx && !m.dy)) return;
    const moves = m.ids
      .filter((id) => m.from[id])
      .map((id) => ({ id, x: m.from[id]!.x + m.dx, y: m.from[id]!.y + m.dy }));
    onmove?.(moves);
    said = words.moved(moves.length);
  }

  function release() {
    const m = drop_();
    if (!m?.live) return;
    // The click that ends a drag doesn't select or open what it lands on.
    const swallow = (event: Event) => event.stopPropagation();
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, true));
    commit(m);
  }

  /** Moves an item (and the selection it is in) a step from the keyboard. */
  export function nudge(id: string, dx: number, dy: number): boolean {
    if (moving && !moving.keys) return false;
    if (!moving) {
      if (!begin(id, { keys: true })) return false;
      lift();
      window.addEventListener("keyup", shiftUp);
    }
    moving!.dx += dx;
    moving!.dy += dy;
    return true;
  }

  function shiftUp(event: KeyboardEvent) {
    if (event.key === "Shift") commit(drop_());
  }

  /** A drag from outside the canvas, over it. */
  let dropping = $state(false);
  function dragOver(event: DragEvent) {
    if (!ondropat || !(canDrop?.(event) ?? true)) return;
    event.preventDefault();
    dropping = true;
  }
  function dragLeave(event: DragEvent) {
    const to = event.relatedTarget as Node | null;
    if (to && ref?.contains(to)) return;
    dropping = false;
  }
  function dropped(event: DragEvent) {
    if (!dropping) return;
    event.preventDefault();
    dropping = false;
    ondropat?.(toCanvas(event.clientX, event.clientY), event);
  }

  /** A selection box being drawn, in canvas units, and the selection it started from. */
  let box = $state<{
    from: CanvasPoint;
    to: CanvasPoint;
    base: string[];
  } | null>(null);
  const boxRect = $derived(
    box && {
      x: Math.min(box.from.x, box.to.x),
      y: Math.min(box.from.y, box.to.y),
      width: Math.abs(box.to.x - box.from.x),
      height: Math.abs(box.to.y - box.from.y),
    },
  );
  function drawBox(to: CanvasPoint) {
    if (!box) return;
    box.to = to;
    const hit = [...items]
      .filter(([, entry]) => intersects(entry.rect, boxRect!))
      .map(([key]) => key);
    selected = [...new Set([...box.base, ...hit])];
  }

  // Pointers: a drag on the ground pans, the middle button pans anywhere,
  // one finger pans and two pinch.
  const pointers = new Map<number, CanvasPoint>();
  /** Where a press on the ground began, to tell a click from a drag. */
  let pressed: CanvasPoint | null = null;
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
    pressed = null;
    pinch = {
      view,
      mid: { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 },
      distance: Math.max(1, Math.hypot(a!.x - b!.x, a!.y - b!.y)),
    };
  }

  function down(event: PointerEvent) {
    const touch = event.pointerType === "touch";
    const onAnItem = on(
      event.target,
      ".mica-canvas-item, .mica-canvas-connector",
    );
    // What the overlay holds is its own; an item takes a mouse press, while
    // a finger on it pans until a long press picks it up.
    if (on(event.target, ".mica-canvas-surface-overlay > *")) return;
    if (!touch && event.button !== 1 && onAnItem) return;
    if (!touch) {
      if (event.button === 1) event.preventDefault();
      else if (event.button !== 0) return;
    }
    const at = local(event.clientX, event.clientY);
    if (!pointers.size && event.button === 0) pressed = onAnItem ? null : at;
    if (
      !touch &&
      event.button === 0 &&
      (event.shiftKey || ground === "select")
    ) {
      ref?.setPointerCapture?.(event.pointerId);
      const from = pointAt(view, at);
      box = { from, to: from, base: event.shiftKey ? selected : [] };
      return;
    }
    pointers.set(event.pointerId, at);
    if (pointers.size === 2) startPinch();
    else if (pointers.size === 1) startPan();
  }

  function move(event: PointerEvent) {
    if (box) {
      drawBox(toCanvas(event.clientX, event.clientY));
      return;
    }
    const was = pointers.get(event.pointerId);
    if (!was) return;
    const at = local(event.clientX, event.clientY);
    // Held only once it moves, so a tap still clicks what is under it.
    if (pinch || Math.hypot(at.x - was.x, at.y - was.y) > 0)
      ref?.setPointerCapture?.(event.pointerId);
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
    // A click or tap on the ground, with no drag, clears the selection.
    if (pressed && event.type === "pointerup" && pointers.size <= 1) {
      const at = local(event.clientX, event.clientY);
      const far = Math.hypot(at.x - pressed.x, at.y - pressed.y);
      if (far < 4 && !event.shiftKey) selected = [];
    }
    pressed = null;
    box = null;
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
    if (event.defaultPrevented || event.altKey || typing(event.target)) return;
    if (event.key === "Escape" && moving) {
      drop_();
      event.preventDefault();
      return;
    }
    if (event.key === "Escape" && (box || selected.length)) {
      if (box) selected = box.base;
      else selected = [];
      box = null;
      event.preventDefault();
      return;
    }
    if (
      (event.key === "Delete" || event.key === "Backspace") &&
      ondelete &&
      selected.length &&
      !moving
    ) {
      const ids = selected;
      selected = [];
      ondelete(ids);
      said = words.deleted(ids.length);
      event.preventDefault();
      return;
    }
    if (event.metaKey || event.ctrlKey) {
      if (event.key !== "a" && event.key !== "A") return;
      selected = [...items.keys()];
      event.preventDefault();
      return;
    }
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
      drop_();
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
  class:moving={!!moving?.live && !moving.keys}
  class:drop-over={dropping}
  style:--gap="{gap}px"
  style:--gap-x="{gap ? ((-x * scale) % gap) - gap / 2 : 0}px"
  style:--gap-y="{gap ? ((-y * scale) % gap) - gap / 2 : 0}px"
  onpointerdown={down}
  onpointermove={move}
  onpointerup={up}
  onpointercancel={up}
  onkeydown={keydown}
  onfocusout={(event) => {
    // Keys let go of, in effect, when focus leaves the canvas.
    const to = event.relatedTarget as Node | null;
    if (moving?.keys && !(to && ref?.contains(to))) commit(drop_());
  }}
  ondragenter={dragOver}
  ondragover={dragOver}
  ondragleave={dragLeave}
  ondrop={dropped}
>
  <div
    class="mica-canvas-surface-world"
    style:transform="scale({scale}) translate({-x}px, {-y}px)"
    style:--mica-canvas-zoom={scale}
    data-detail={detail}
  >
    {@render children?.()}
  </div>
  {#if boxRect}
    <div
      class="mica-canvas-surface-box"
      aria-hidden="true"
      style:left="{(boxRect.x - x) * scale}px"
      style:top="{(boxRect.y - y) * scale}px"
      style:width="{boxRect.width * scale}px"
      style:height="{boxRect.height * scale}px"
    ></div>
  {/if}
  {#if overlay}
    <div class="mica-canvas-surface-overlay">{@render overlay()}</div>
  {/if}
  <p id="{uid}-help" class="mica-visually-hidden">
    {words.help}{ondelete ? ` ${words.deleteHelp}` : ""}
  </p>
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
    .mica-canvas-surface.panning,
    .mica-canvas-surface.moving {
      cursor: grabbing;
    }
    .mica-canvas-surface.drop-over {
      box-shadow: inset 0 0 0 2px var(--mica-accent);
    }
    .mica-canvas-surface-world {
      position: absolute;
      top: 0;
      left: 0;
      width: 0;
      height: 0;
      transform-origin: 0 0;
    }
    .mica-canvas-surface-box {
      position: absolute;
      border: var(--mica-line-width) solid var(--mica-app-accent);
      border-radius: var(--mica-radius-xs);
      background: var(--mica-app-accent-soft);
      pointer-events: none;
    }
    /* Text marked readable grows as the canvas zooms out, so it never draws
     smaller on screen than --mica-canvas-readable of its size (up to 4×). */
    .mica-canvas-surface-world :global(.mica-canvas-readable) {
      font-size: calc(
        1em *
          min(
            4,
            max(1, var(--mica-canvas-readable) / var(--mica-canvas-zoom, 1))
          )
      );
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
