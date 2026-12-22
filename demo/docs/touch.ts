// What a component does with a mouse, trackpad and touch, for its docs page,
// where it differs from a plain click or tap. Each row is the gesture and
// what it does.
export type Gestures = [gesture: string, does: string][];

export const touch: Record<string, Gestures> = {
  Sheet: [
    ["Drag a bottom sheet's handle up", "Opens the rest of a taller sheet"],
    ["Drag it down", "Closes the sheet, or half closes a fully open one"],
    ["Tap it", "Opens the rest, then closes the sheet"],
  ],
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
    ["Click the ground", "Clears the selection"],
    [
      "Shift-drag the ground",
      'Draws a box that selects what it touches; a plain drag with ground="select"',
    ],
  ],
  CanvasItem: [
    ["Click, tap", "Selects the item alone"],
    ["Shift-click", "Adds the item to the selection, or takes it out"],
    ["Double click", "Opens the item, with onopen"],
    ["Drag", "Moves the item and the selection it is in, snapped to the grid"],
    ["Alt while dragging", "Places it freely, off the grid"],
    ["Long press, then drag", "Moves the item on a touch screen"],
    ["Finger on an item", "Moves the view, until a long press picks it up"],
    ["Drag a handle", "Resizes a resizable item selected alone"],
  ],
  CanvasFrame: [
    ["Click, tap the header", "Selects the frame alone"],
    [
      "Drag the header",
      "Moves the frame and what sits in it; a long press first on touch",
    ],
    ["Drag inside the frame", "Moves the view, or draws a selection box"],
    ["Drag a handle", "Resizes the frame selected alone"],
    ["Double click the header", "Opens the frame, with onopen"],
    [
      "Let an item go inside",
      "Hands it to the frame's onadd, such as a lane's",
    ],
  ],
  CanvasConnector: [
    ["Click, tap the line or label", "Selects a connector with an id alone"],
    ["Shift-click", "Adds the connector to the selection, or takes it out"],
    ["Double click", "Opens the connector, with onopen"],
    [
      "Drag a handle on an item's side",
      "Draws a new one, with onconnect: let go on another item, or on the ground",
    ],
  ],
};
