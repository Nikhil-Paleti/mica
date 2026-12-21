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
/** Screen pixels in from each edge of the view. */
export interface CanvasInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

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

/** True when all of `inner` lies inside `outer`. */
export function contains(outer: CanvasRect, inner: CanvasRect): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}

/** True when the middle of `inner` lies inside `outer`: how a frame holds an item. */
export function holds(outer: CanvasRect, inner: CanvasRect): boolean {
  const x = inner.x + inner.width / 2;
  const y = inner.y + inner.height / 2;
  return (
    x >= outer.x &&
    x <= outer.x + outer.width &&
    y >= outer.y &&
    y <= outer.y + outer.height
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
 * pixels, `padding` pixels in from each edge (or `CanvasInsets` for each
 * edge its own), at a zoom between `min` and
 * `max` (default 0.1 and 1, so fitting never blows small content up).
 */
export function fitView(
  bounds: CanvasRect,
  size: { width: number; height: number },
  {
    padding = 48 as number | CanvasInsets,
    min = 0.1,
    max = 1,
  }: { padding?: number | CanvasInsets; min?: number; max?: number } = {},
): CanvasView {
  const pad =
    typeof padding === "number"
      ? { top: padding, right: padding, bottom: padding, left: padding }
      : padding;
  const room = {
    width: Math.max(1, size.width - pad.left - pad.right),
    height: Math.max(1, size.height - pad.top - pad.bottom),
  };
  const scale = clamp(
    Math.min(
      room.width / Math.max(bounds.width, 1),
      room.height / Math.max(bounds.height, 1),
    ),
    min,
    max,
  );
  // Centered in the room the padding leaves.
  return {
    x: bounds.x + bounds.width / 2 - (pad.left + room.width / 2) / scale,
    y: bounds.y + bounds.height / 2 - (pad.top + room.height / 2) / scale,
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

/** A side of a box, where a connector meets it. */
export type CanvasSide = "top" | "right" | "bottom" | "left";

/** A cubic curve: where it starts and ends, and the two points that bend it. */
export interface CanvasCurve {
  start: CanvasPoint;
  c1: CanvasPoint;
  c2: CanvasPoint;
  end: CanvasPoint;
}

const outward: Record<CanvasSide, CanvasPoint> = {
  top: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  bottom: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

/** The middle of a box's side. */
export function anchorOf(r: CanvasRect, side: CanvasSide): CanvasPoint {
  const o = outward[side];
  return {
    x: r.x + (r.width * (o.x + 1)) / 2,
    y: r.y + (r.height * (o.y + 1)) / 2,
  };
}

/**
 * The sides two boxes face each other on: left and right when the gap
 * between them is wider across than down, top and bottom when it is wider
 * down. A point is a box with no size.
 */
export function facingSides(
  a: CanvasRect,
  b: CanvasRect,
): [CanvasSide, CanvasSide] {
  const dx = b.x + b.width / 2 - (a.x + a.width / 2);
  const dy = b.y + b.height / 2 - (a.y + a.height / 2);
  const across = Math.max(b.x - a.x - a.width, a.x - b.x - b.width);
  const down = Math.max(b.y - a.y - a.height, a.y - b.y - b.height);
  // Overlapping both ways: go by how far apart their centers are, for their sizes.
  const sideways =
    across > 0 || down > 0
      ? across >= down
      : Math.abs(dx) / Math.max(1, a.width + b.width) >=
        Math.abs(dy) / Math.max(1, a.height + b.height);
  if (sideways) return dx >= 0 ? ["right", "left"] : ["left", "right"];
  return dy >= 0 ? ["bottom", "top"] : ["top", "bottom"];
}

/** The side of a box nearest a point, measured for the box's shape. */
export function nearestSide(r: CanvasRect, p: CanvasPoint): CanvasSide {
  const dx = (p.x - r.x - r.width / 2) / Math.max(1, r.width / 2);
  const dy = (p.y - r.y - r.height / 2) / Math.max(1, r.height / 2);
  if (Math.abs(dx) >= Math.abs(dy)) return dx >= 0 ? "right" : "left";
  return dy >= 0 ? "bottom" : "top";
}

/**
 * A curve from `start` to `end` that leaves and arrives square to the given
 * sides; an end with no side bends gently toward the other end.
 */
export function curveBetween(
  start: CanvasPoint,
  startSide: CanvasSide | undefined,
  end: CanvasPoint,
  endSide: CanvasSide | undefined,
): CanvasCurve {
  const bend = (from: CanvasPoint, to: CanvasPoint, side?: CanvasSide) => {
    if (!side)
      return {
        x: from.x + (to.x - from.x) / 3,
        y: from.y + (to.y - from.y) / 3,
      };
    const o = outward[side];
    // How far the other end lies out from this side: half that, so close
    // ends don't loop; a little more when it lies behind, to curve round.
    const along = (to.x - from.x) * o.x + (to.y - from.y) * o.y;
    const reach = clamp(
      along > 0 ? along / 2 : 24 + Math.sqrt(-along) * 4,
      24,
      160,
    );
    return { x: from.x + o.x * reach, y: from.y + o.y * reach };
  };
  return {
    start,
    c1: bend(start, end, startSide),
    c2: bend(end, start, endSide),
    end,
  };
}

/** The point a share `t` (0 to 1) of the way along a curve. */
export function pointOnCurve(c: CanvasCurve, t: number): CanvasPoint {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const d = 3 * u * t * t;
  const e = t * t * t;
  return {
    x: a * c.start.x + b * c.c1.x + d * c.c2.x + e * c.end.x,
    y: a * c.start.y + b * c.c1.y + d * c.c2.y + e * c.end.y,
  };
}

/** A number cut to two decimals, for short SVG paths. */
const short = (n: number) => Math.round(n * 100) / 100 + 0;
const at = (p: CanvasPoint) => `${short(p.x)} ${short(p.y)}`;

/** A curve as an SVG path. */
export const curvePath = ({ start, c1, c2, end }: CanvasCurve) =>
  `M${at(start)}C${at(c1)} ${at(c2)} ${at(end)}`;

/**
 * An arrowhead at a curve's end, `size` long, as an SVG path; `atStart`
 * puts it at the start, pointing back.
 */
export function arrowAt(c: CanvasCurve, size: number, atStart = false) {
  const tip = atStart ? c.start : c.end;
  // The way the curve is heading as it arrives.
  let from = atStart ? c.c1 : c.c2;
  if (from.x === tip.x && from.y === tip.y) from = atStart ? c.end : c.start;
  const length = Math.hypot(tip.x - from.x, tip.y - from.y) || 1;
  const ux = (tip.x - from.x) / length;
  const uy = (tip.y - from.y) / length;
  const back = { x: tip.x - ux * size, y: tip.y - uy * size };
  const half = size * 0.45;
  return (
    `M${at({ x: back.x - uy * half, y: back.y + ux * half })}` +
    `L${at(tip)}` +
    `L${at({ x: back.x + uy * half, y: back.y - ux * half })}Z`
  );
}

/** Whether a point lies inside a box grown by `margin`. */
const inside = (p: CanvasPoint, r: CanvasRect, margin: number) =>
  p.x > r.x - margin &&
  p.x < r.x + r.width + margin &&
  p.y > r.y - margin &&
  p.y < r.y + r.height + margin;

/** How many of `boxes` a curve runs through, `margin` around each counted. */
export function crossings(
  c: CanvasCurve,
  boxes: readonly CanvasRect[],
  margin = 4,
): number {
  const points = Array.from({ length: 19 }, (_, i) =>
    pointOnCurve(c, (i + 1) / 20),
  );
  return boxes.filter((r) => points.some((p) => inside(p, r, margin))).length;
}

/**
 * A curve from box `a` to box `b` that leaves and arrives on the same side
 * of both, bowing out past every box in `boxes` that lies between them, so
 * it goes over (top), under (bottom) or round (left, right) a row of boxes
 * instead of through them.
 */
export function bowAround(
  a: CanvasRect,
  b: CanvasRect,
  side: CanvasSide,
  boxes: readonly CanvasRect[],
  gap = 24,
): CanvasCurve {
  const start = anchorOf(a, side);
  const end = anchorOf(b, side);
  const o = outward[side];
  const across = o.x === 0;
  // Along the line out of this side, how far each box reaches: the farthest
  // of the two ends and the boxes between them, then a gap.
  const reach = (r: CanvasRect) =>
    across ? (o.y < 0 ? -r.y : r.y + r.height) : o.x < 0 ? -r.x : r.x + r.width;
  // The boxes between the ends: across the span between them, and level
  // with them (in the band the two ends take up the other way).
  const span = (r: CanvasRect, x: boolean) =>
    x ? [r.x, r.x + r.width] : [r.y, r.y + r.height];
  const [lo, hi] = across
    ? [Math.min(start.x, end.x), Math.max(start.x, end.x)]
    : [Math.min(start.y, end.y), Math.max(start.y, end.y)];
  const band = [
    Math.min(span(a, !across)[0]!, span(b, !across)[0]!),
    Math.max(span(a, !across)[1]!, span(b, !across)[1]!),
  ];
  const between = boxes.filter((r) => {
    const [from, to] = span(r, across);
    const [near, far] = span(r, !across);
    return from! < hi && to! > lo && near! < band[1]! && far! > band[0]!;
  });
  const edge = Math.max(...[a, b, ...between].map(reach)) + gap;
  // A cubic whose controls stand out by d bows out by 3/4 of d.
  const out = (p: CanvasPoint) => {
    const from = across ? p.y * (o.y < 0 ? -1 : 1) : p.x * (o.x < 0 ? -1 : 1);
    const d = ((edge - from) * 4) / 3;
    return { x: p.x + o.x * d, y: p.y + o.y * d };
  };
  return { start, c1: out(start), c2: out(end), end };
}

/**
 * Where along a curve to put its label: the middle, or the nearest share of
 * the way to it whose point isn't on any of `boxes`.
 */
export function labelAt(c: CanvasCurve, boxes: readonly CanvasRect[]) {
  for (const t of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
    const p = pointOnCurve(c, t);
    if (!boxes.some((r) => inside(p, r, 8))) return p;
  }
  return pointOnCurve(c, 0.5);
}
