// The canvas's plain math: points and boxes in canvas units, the view onto
// them, fitting, snapping and the zoom's detail level. No DOM, so it runs
// anywhere and apps can use it for their own layout.

/** A point in canvas units. */
export interface CanvasPoint {
  x: number;
  y: number;
}

/** A box in canvas units: its top-left corner and size. */
export interface CanvasRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * What the screen shows of the canvas: the canvas point at the view's
 * top-left corner, and the zoom (1 is 100%).
 */
export interface CanvasView {
  x: number;
  y: number;
  scale: number;
}

/** How much an item shows at the current zoom. */
export type CanvasDetail = "full" | "compact" | "overview";

/** The zooms below which items go compact, then to an overview. */
export interface CanvasDetailLevels {
  /** Below this zoom, items are compact. Default 0.75. */
  compact: number;
  /** Below this zoom, items are an overview. Default 0.4. */
  overview: number;
}

export type CanvasDirection = "up" | "down" | "left" | "right";

export const defaultDetailLevels: CanvasDetailLevels = {
  compact: 0.75,
  overview: 0.4,
};

/** A point on the screen, relative to the view's top-left, as a canvas point. */
export function toCanvas(view: CanvasView, at: CanvasPoint): CanvasPoint {
  return { x: view.x + at.x / view.scale, y: view.y + at.y / view.scale };
}

/** A canvas point as a point on the screen, relative to the view's top-left. */
export function toScreen(view: CanvasView, point: CanvasPoint): CanvasPoint {
  return {
    x: (point.x - view.x) * view.scale,
    y: (point.y - view.y) * view.scale,
  };
}

/** `value` kept between `min` and `max`. */
export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * The view zoomed to `scale`, keeping the canvas point under `at` (a screen
 * point relative to the view's top-left) where it is.
 */
export function zoomAt(
  view: CanvasView,
  scale: number,
  at: CanvasPoint,
): CanvasView {
  const fixed = toCanvas(view, at);
  return { x: fixed.x - at.x / scale, y: fixed.y - at.y / scale, scale };
}

/** The canvas box a view of `size` screen pixels shows. */
export function viewRect(
  view: CanvasView,
  size: { width: number; height: number },
): CanvasRect {
  return {
    x: view.x,
    y: view.y,
    width: size.width / view.scale,
    height: size.height / view.scale,
  };
}

/** The smallest box holding every one of `rects`, or undefined for none. */
export function boundsOf(rects: Iterable<CanvasRect>): CanvasRect | undefined {
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const r of rects) {
    left = Math.min(left, r.x);
    top = Math.min(top, r.y);
    right = Math.max(right, r.x + r.width);
    bottom = Math.max(bottom, r.y + r.height);
  }
  if (left === Infinity) return undefined;
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/** True when the two boxes overlap or touch. */
export function intersects(a: CanvasRect, b: CanvasRect): boolean {
  return (
    a.x <= b.x + b.width &&
    b.x <= a.x + a.width &&
    a.y <= b.y + b.height &&
    b.y <= a.y + a.height
  );
}

/** A box grown by `by` on every side. */
export const grow = (r: CanvasRect, by: number): CanvasRect => ({
  x: r.x - by,
  y: r.y - by,
  width: r.width + by * 2,
  height: r.height + by * 2,
});

/**
 * The view that shows all of `bounds` centered in a view of `size` screen
 * pixels, `padding` pixels in from each edge, at a zoom between `min` and
 * `max` (default 0.1 and 1, so fitting never blows small content up).
 */
export function fitView(
  bounds: CanvasRect,
  size: { width: number; height: number },
  { padding = 48, min = 0.1, max = 1 } = {},
): CanvasView {
  const room = {
    width: Math.max(1, size.width - padding * 2),
    height: Math.max(1, size.height - padding * 2),
  };
  const scale = clamp(
    Math.min(
      room.width / Math.max(bounds.width, 1),
      room.height / Math.max(bounds.height, 1),
    ),
    min,
    max,
  );
  return {
    x: bounds.x + bounds.width / 2 - size.width / 2 / scale,
    y: bounds.y + bounds.height / 2 - size.height / 2 / scale,
    scale,
  };
}

/** `value` rounded to the nearest multiple of `grid`; as is when `grid` is 0. */
export const snapTo = (value: number, grid: number) =>
  // `+ 0` turns -0 into 0.
  grid > 0 ? Math.round(value / grid) * grid + 0 : value;

/** How much an item shows at `scale`: full, then compact, then an overview. */
export function detailAt(
  scale: number,
  levels: Partial<CanvasDetailLevels> = {},
): CanvasDetail {
  const { compact, overview } = { ...defaultDetailLevels, ...levels };
  if (scale < overview) return "overview";
  if (scale < compact) return "compact";
  return "full";
}

/**
 * The id of the box nearest `from` in a direction, for moving focus with the
 * arrow keys: only boxes whose center lies that way count, and a box straight
 * ahead beats one off to the side. Undefined when none lies that way.
 */
export function nearestIn<K>(
  from: CanvasRect,
  direction: CanvasDirection,
  boxes: Iterable<readonly [K, CanvasRect]>,
): K | undefined {
  const cx = from.x + from.width / 2;
  const cy = from.y + from.height / 2;
  let best: K | undefined;
  let score = Infinity;
  for (const [key, r] of boxes) {
    const dx = r.x + r.width / 2 - cx;
    const dy = r.y + r.height / 2 - cy;
    const ahead =
      direction === "right"
        ? dx
        : direction === "left"
          ? -dx
          : direction === "down"
            ? dy
            : -dy;
    const side = direction === "left" || direction === "right" ? dy : dx;
    if (ahead <= 0) continue;
    // Off to the side counts double, so a row or column reads in order.
    const s = ahead + Math.abs(side) * 2;
    if (s < score) {
      score = s;
      best = key;
    }
  }
  return best;
}
