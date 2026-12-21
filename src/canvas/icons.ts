// Icons for canvas tools, on mica's 24px stroke grid. CanvasToolbar adds them
// with addIcons when mica/canvas is imported, so <Icon name="frame" /> works
// anywhere once it is.

/** Path data for each canvas icon. */
export const canvasIcons = {
  /** The select tool: an arrow pointer. */
  cursor: "M6 4l12 7.5-5.4 1.5-2.4 5.4Z",
  /** The pan tool: arrows four ways. */
  pan: "M12 3v18M3 12h18M12 3 9.75 5.25M12 3l2.25 2.25M12 21l-2.25-2.25M12 21l2.25-2.25M3 12l2.25-2.25M3 12l2.25 2.25M21 12l-2.25-2.25M21 12l-2.25 2.25",
  /** A frame: a box with its edges run long. */
  frame: "M7.5 3v18M16.5 3v18M3 7.5h18M3 16.5h18",
  /** Fit everything: four corners. */
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
} as const;
