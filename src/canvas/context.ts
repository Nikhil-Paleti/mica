// What a CanvasSurface shares with the pieces inside it: the view, the items
// placed on it, and ways to move the view. CanvasItem reads it, and so can an
// app's own pieces (a zoom readout, a minimap) through getCanvas().
import { getContext, setContext } from "svelte";
import type {
  CanvasDetail,
  CanvasPoint,
  CanvasRect,
  CanvasSide,
  CanvasView,
} from "./geometry";

/** One item on a canvas, as the surface knows it. */
export interface CanvasEntry {
  /** Its box in canvas units, as drawn now. */
  readonly rect: CanvasRect;
  /** Its element, for focus. */
  readonly element: HTMLElement | null;
  /** Its tint as CSS, for a minimap; left out when it has none. */
  readonly tint?: string;
}

/** A frame on the canvas, as the surface knows it, beside its entry in `items`. */
export interface CanvasFrameEntry {
  /** Its color as CSS, for a minimap. */
  readonly color: string;
  /** Called with the items a move brings into it. */
  readonly onadd?: (ids: string[]) => void;
}

/** Items being moved and how far, in canvas units, before the move is committed. */
export interface CanvasMoving {
  readonly ids: readonly string[];
  readonly dx: number;
  readonly dy: number;
  /** True once a pointer drag has started for real (or for keys, at once). */
  readonly live: boolean;
}

/** A connector being drawn out of an item, before it is let go. */
export interface CanvasLinking {
  readonly from: string;
  /** The item it would join, under the pointer or picked by the arrows. */
  to?: string;
  /** The side of `from` it leaves. */
  fromSide: CanvasSide;
  /** Its loose end, in canvas units. */
  at: CanvasPoint;
  /** Drawn from the keyboard, not the pointer. */
  readonly keys: boolean;
}

/** A canvas, as the pieces inside its CanvasSurface see it. Reactive. */
export interface Canvas {
  /** What the screen shows: the canvas point at the top-left, and the zoom. */
  readonly view: CanvasView;
  /** The surface's size on screen, in pixels; 0 by 0 until mounted. */
  readonly size: { width: number; height: number };
  /** How much items show at this zoom: "full", "compact" or "overview". */
  readonly detail: CanvasDetail;
  /** Canvas units between grid dots, which moves snap to. */
  readonly grid: number;
  /** Moves and resizes snap to the grid. */
  readonly snap: boolean;
  /** The surface takes resizes (it has `onresize`). */
  readonly resizable: boolean;
  /** The surface takes new connectors (it has `onconnect`). */
  readonly connectable: boolean;
  /** A connector being drawn out of an item, or null. */
  readonly linking: CanvasLinking | null;
  /** Starts drawing a connector out of an item's side with the pointer. */
  link(id: string, side: CanvasSide, event: PointerEvent): boolean;
  /** Starts a connector from an item with the keyboard. */
  linkByKeys(id: string): boolean;
  /** Commits an item's new box. */
  resize(id: string, rect: CanvasRect): void;
  /** The canvas box on screen, a little grown, so items just outside draw too. */
  readonly visible: CanvasRect;
  /** Every item placed on the canvas, by id. */
  readonly items: ReadonlyMap<string, CanvasEntry>;
  /** The frames among the items, by id. */
  readonly frames: ReadonlyMap<string, CanvasFrameEntry>;
  /** Marks an item as a frame; call what it returns to unmark it. */
  registerFrame(id: string, entry: CanvasFrameEntry): () => void;
  /**
   * What sits in a frame: the ids of the items whose middle is inside its
   * box (smaller frames too), which move along with it.
   */
  within(id: string): string[];
  /** The ids of the selected items. */
  readonly selected: readonly string[];
  /** Selects `ids` alone ("only"), adds them ("add"), or flips each ("toggle"). */
  select(ids: string[], how?: "only" | "add" | "toggle"): void;
  /** Adds an item; call what it returns to take it away again. */
  register(id: string, entry: CanvasEntry): () => void;
  /** A move under way, drawn as a preview until it is committed, or null. */
  readonly moving: CanvasMoving | null;
  /** Starts a pointer drag of an item (and the selection it is in); false when the canvas can't move items. */
  grab(id: string, event: PointerEvent): boolean;
  /** Moves an item (and the selection it is in) by a step from the keyboard; committed when Shift is let go. */
  nudge(id: string, dx: number, dy: number): boolean;
  /** Moves the view so `point` sits at the center. */
  panTo(point: CanvasPoint): void;
  /** Moves the view the least it takes to show all of `rect`. */
  reveal(rect: CanvasRect): void;
  /** Zooms to `scale`, keeping `at` (a screen point in the surface) still; default the center. */
  zoomTo(scale: number, at?: CanvasPoint): void;
  /** Fits `rect`, or every item when left out, in the view. */
  fit(rect?: CanvasRect): void;
  /** The view `fit` would set, or undefined with nothing to fit. */
  fitted(rect?: CanvasRect): CanvasView | undefined;
  /** A point on the screen (clientX, clientY) as a canvas point. */
  toCanvas(clientX: number, clientY: number): CanvasPoint;
}

const key = Symbol("mica-canvas");

export const setCanvas = (canvas: Canvas) => setContext(key, canvas);

/** The CanvasSurface around this component, or undefined outside one. */
export const getCanvas = () => getContext<Canvas | undefined>(key);
