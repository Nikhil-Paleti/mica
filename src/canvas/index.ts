// mica/canvas: A pannable, zoomable plane of items. Opt-in: it is not part of
// the root `mica` import, so apps without a canvas carry none of its code.
export {
  default as CanvasSurface,
  type CanvasSurfaceLabels,
} from "./CanvasSurface.svelte";
export { getCanvas, type Canvas, type CanvasEntry } from "./context";
export {
  boundsOf,
  clamp,
  defaultDetailLevels,
  detailAt,
  fitView,
  grow,
  intersects,
  nearestIn,
  snapTo,
  toCanvas,
  toScreen,
  viewRect,
  zoomAt,
  type CanvasDetail,
  type CanvasDetailLevels,
  type CanvasDirection,
  type CanvasPoint,
  type CanvasRect,
  type CanvasView,
} from "./geometry";
