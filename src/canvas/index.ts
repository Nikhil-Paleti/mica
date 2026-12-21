// mica/canvas: A pannable, zoomable plane of items. Opt-in: it is not part of
// the root `mica` import, so apps without a canvas carry none of its code.
export {
  default as CanvasSurface,
  type CanvasLink,
  type CanvasMove,
  type CanvasSurfaceLabels,
} from "./CanvasSurface.svelte";
export {
  default as CanvasItem,
  type CanvasHandle,
  type CanvasItemState,
} from "./CanvasItem.svelte";
export {
  default as CanvasFrame,
  type CanvasFrameLabels,
} from "./CanvasFrame.svelte";
export { default as CanvasMinimap } from "./CanvasMinimap.svelte";
export {
  default as CanvasToolbar,
  type CanvasToolbarLabels,
  type CanvasZoom,
} from "./CanvasToolbar.svelte";
export {
  default as CanvasSelectionBar,
  type CanvasKeyHint,
  type CanvasSelectionBarLabels,
} from "./CanvasSelectionBar.svelte";
export { canvasIcons } from "./icons";
export {
  default as CanvasConnector,
  type CanvasEnd,
} from "./CanvasConnector.svelte";
export {
  getCanvas,
  type Canvas,
  type CanvasEntry,
  type CanvasFrameEntry,
  type CanvasLinking,
  type CanvasMoving,
} from "./context";
export {
  anchorOf,
  arrowAt,
  boundsOf,
  clamp,
  contains,
  curveBetween,
  curvePath,
  bowAround,
  crossings,
  defaultDetailLevels,
  detailAt,
  facingSides,
  fitView,
  grow,
  holds,
  intersects,
  labelAt,
  nearestIn,
  nearestSide,
  pointOnCurve,
  snapTo,
  toCanvas,
  toScreen,
  viewRect,
  zoomAt,
  type CanvasCurve,
  type CanvasDetail,
  type CanvasDetailLevels,
  type CanvasDirection,
  type CanvasPoint,
  type CanvasRect,
  type CanvasSide,
  type CanvasView,
  type CanvasInsets,
} from "./geometry";
