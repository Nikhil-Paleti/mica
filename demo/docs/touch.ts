// What a component does with a mouse, trackpad and touch, for its docs page,
// where it differs from a plain click or tap. Each row is the gesture and
// what it does.
export type Gestures = [gesture: string, does: string][];

export const touch: Record<string, Gestures> = {
  CanvasSurface: [
    ["Drag the ground", "Moves the view"],
    ["Middle button drag", "Moves the view, over items too"],
    [
      "Wheel, two-finger scroll",
      "Moves the view; Shift and the wheel moves it sideways",
    ],
    ["Pinch, Ctrl+wheel", "Zooms around the pointer"],
    ["One finger", "Moves the view"],
    ["Two fingers", "Zoom and move together"],
  ],
};
