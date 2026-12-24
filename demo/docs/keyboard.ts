// The keys each interactive component answers to, for its docs page. Each
// row is the keys, as a person would press them, and what they do. Only
// what the component itself (or Bits UI under it) handles: native behaviour
// that every element has, such as Tab moving focus, is left out unless the
// component changes it.
export type Keys = [keys: string, does: string][];

export const keyboard: Record<string, Keys> = {
  // Inputs
  Select: [
    ["Enter, Space, ↓", "Opens the list"],
    ["↑", "Opens the list on the last option"],
    ["↑ ↓, Home, End", "Moves between options"],
    ["Enter", "Picks the highlighted option"],
    [
      "Letters",
      "Picks the option whose hint is that key, or else finds the option that starts with them (picking it while the list is closed)",
    ],
    ["Esc", "Closes the list without picking"],
  ],
  Combobox: [
    ["Letters", "Filters the options"],
    ["↓", "Opens the list"],
    ["↑ ↓", "Moves between options, wrapping at the ends"],
    [
      "Enter",
      "Picks the highlighted option, or the row that creates what was typed",
    ],
    ["Esc", "Closes the list and puts back the chosen option's label"],
  ],
  TagField: [
    ["Enter, Comma", "Adds what was typed as a tag"],
    ["Backspace", "Steps onto the last tag when the field is empty"],
    ["Backspace, Delete", "Removes the focused tag"],
    ["→", "Goes back to the field from the last tag"],
  ],
  RadioGroup: [
    ["↑ ↓ ← →", "Chooses the next or previous option, wrapping at the ends"],
    ["Home, End", "Chooses the first or last option"],
    ["Space", "Chooses the focused option"],
    ["Tab", "Enters the group on the chosen option, then leaves it"],
  ],
  AccentPicker: [
    ["← → ↑ ↓", "Chooses the next or previous color, wrapping at the ends"],
    ["Home, End", "Chooses the first or last color"],
    ["Space", "Chooses the focused color"],
    ["Tab", "Enters the group on the chosen color, then leaves it"],
  ],
  SegmentedControl: [
    ["← → ↑ ↓", "Chooses the next or previous segment, wrapping at the ends"],
    ["Home, End", "Chooses the first or last segment"],
    ["Space", "Chooses the focused segment"],
    ["Tab", "Enters the control on the chosen segment, then leaves it"],
  ],
  ToggleGroup: [
    ["← →", "Moves between the buttons, wrapping at the ends"],
    ["Home, End", "Moves to the first or last button"],
    ["Enter, Space", "Presses or releases the focused button"],
    ["Tab", "Enters the group on one button, then leaves it"],
  ],
  ChipSet: [
    ["← →", "Moves between its chips and their clear buttons"],
    ["Home, End", "Moves to the first or last one"],
  ],
  FilterChip: [
    ["Enter, Space, ↓", "Opens the menu"],
    ["↑ ↓, Home, End", "Moves between options, wrapping at the ends"],
    [
      "Enter, Space",
      "Picks the focused option; the menu stays open when several can be picked",
    ],
    ["Esc", "Closes the menu and returns focus to the chip"],
    ["Tab", "Moves from the chip to its clear button, while it is on"],
  ],
  Slider: [
    ["→ ↑", "Raises the value by one step"],
    ["← ↓", "Lowers the value by one step"],
    ["Home, End", "Sets the minimum or the maximum"],
  ],
  Checkbox: [["Space", "Checks or unchecks the box (Enter does not)"]],
  Switch: [["Space, Enter", "Turns the switch on or off"]],

  // Date and time
  DateField: [
    ["Enter, Space", "Opens the calendar, or picks the focused day in it"],
    ["← →", "Moves a day back or on"],
    ["↑ ↓", "Moves a week back or on"],
    ["Page Up, Page Down", "Moves a month back or on"],
    ["Shift+Page Up, Shift+Page Down", "Moves a year back or on"],
    ["Esc", "Closes the calendar"],
  ],
  TimeField: [
    ["← →", "Moves between the hour, the minutes and AM/PM"],
    [
      "↑ ↓",
      "Raises or lowers the focused part; the minutes move by the step prop",
    ],
    ["Digits", "Types the hour or the minutes"],
    ["A, P", "Sets AM or PM"],
    ["Backspace", "Deletes a digit of the focused part"],
  ],
  DurationPicker: [
    ["← →", "Moves between the presets"],
    ["Enter, Space", "Picks the focused preset"],
    ["Enter", "Sets the length typed in the field"],
    ["Esc", "Puts back the length the field showed before typing"],
  ],
  DayStrip: [
    [
      "← →",
      "Picks the day before or after, moving to the next week at the edges",
    ],
    ["Home, End", "Picks the first or last day of the week"],
    ["Tab", "Enters the strip on the chosen day, then leaves it"],
  ],
  MonthGrid: [
    ["← →", "Moves a day back or on"],
    ["↑ ↓", "Moves a week back or on"],
    [
      "Home, End",
      "Moves to the first or last day of the month that can be pressed",
    ],
    ["Enter, Space", "Calls onselect with the focused day"],
  ],
  YearGrid: [
    ["← →", "Moves a week back or on"],
    ["↑ ↓", "Moves a day back or on"],
    ["Home, End", "Moves to the first day shown or to today"],
    ["Enter, Space", "Calls onselect with the focused day"],
  ],
  HistoryStrip: [
    ["← →", "Moves a day back or on"],
    ["↑ ↓", "Moves a week back or on"],
    ["Home, End", "Moves to the first day shown or to today"],
    ["Enter, Space", "Calls onselect with the focused day"],
  ],

  // Overlays
  Dialog: [
    ["Esc", "Closes the dialog"],
    ["Tab, Shift+Tab", "Moves between controls, staying inside the dialog"],
    ["Enter", "Submits the dialog's form, when it has onsubmit"],
  ],
  ConfirmDialog: [
    ["Esc", "Cancels and closes the dialog"],
    [
      "Tab, Shift+Tab",
      "Moves between Cancel and the confirm button, staying inside",
    ],
    ["Enter, Space", "Presses the focused button; focus starts on Cancel"],
  ],
  Sheet: [
    ["Esc", "Closes the sheet"],
    ["Tab, Shift+Tab", "Moves between controls, staying inside a modal sheet"],
    [
      "Enter, Space on the drag handle",
      "Opens the rest of a taller bottom sheet, then closes it",
    ],
  ],
  Popover: [
    ["Enter, Space", "Opens or closes the popover from its trigger"],
    ["Esc", "Closes the popover and returns focus to the trigger"],
    ["Tab, Shift+Tab", "Moves between controls, staying inside the popover"],
  ],
  Tooltip: [
    ["Tab", "Shows the tooltip when its trigger gets focus"],
    ["Esc", "Hides the tooltip"],
  ],
  Menu: [
    ["Enter, Space, ↓", "Opens the menu"],
    ["↑", "Opens the menu on the last item"],
    ["↑ ↓, Home, End", "Moves between items, wrapping at the ends"],
    ["Enter, Space", "Runs the focused item"],
    ["Letters", "Moves to the item that starts with them"],
    ["Esc", "Closes the menu and returns focus to the trigger"],
  ],
  CommandPalette: [
    ["↑ ↓", "Moves between commands, wrapping at the ends"],
    ["Home, End", "Moves to the first or last command"],
    ["Alt+↑, Alt+↓", "Moves to the previous or next group"],
    ["Enter", "Runs the highlighted command"],
    [
      "Cmd+Enter, Alt+Enter, Shift+Enter",
      "Runs the command's other action (Ctrl+Enter off Apple devices)",
    ],
    ["Esc", "Closes the palette"],
  ],

  // Layout
  Accordion: [
    ["Enter, Space", "Opens or closes the focused section"],
    ["↑ ↓", "Moves to the previous or next heading, wrapping at the ends"],
    ["Home, End", "Moves to the first or last heading"],
  ],
  CardDisclosure: [["Enter, Space", "Shows or hides the details"]],
  SplitView: [
    [
      "← →",
      "Widens or narrows the side panel 16 px at a time, from its resize line",
    ],
    ["Shift+← →", "Widens or narrows it 64 px at a time"],
    ["Home, End", "Makes the panel its narrowest or widest"],
  ],
  SidePanel: [
    ["Esc", "Closes the panel and returns focus to where it was"],
    ["Tab, Shift+Tab", "Stays inside the panel when it opens as a modal sheet"],
  ],

  // Navigation
  Sidebar: [
    ["Enter, Space", "On the menu button, collapses or expands the sidebar"],
    ["Esc", "Closes the sidebar when it opens over the page (overlay)"],
    [
      "Tab, Shift+Tab",
      "Moves between its links, staying inside the open overlay",
    ],
  ],
  NavSection: [["Enter", "On a title that is a link, opens its page"]],
  NavItem: [
    ["Enter", "Opens the item's page"],
    ["Enter, Space", "On the fold arrow, shows or hides the nested items"],
  ],
  Tabs: [
    [
      "← →",
      "Moves to the previous or next tab and shows it, wrapping at the ends",
    ],
    ["Home, End", "Moves to the first or last tab and shows it"],
    ["Enter, Space", "Shows the focused tab, when manual is set"],
    ["Tab", "Moves from the current tab into its panel"],
  ],
  Switcher: [
    ["Enter, Space, ↓", "Opens the list"],
    ["↑", "Opens the list on the last item"],
    ["↑ ↓, Home, End", "Moves between items, wrapping at the ends"],
    [
      "Enter, Space",
      "Switches to the focused item, or runs the focused action",
    ],
    ["Letters", "Moves to the item that starts with them"],
    ["Esc", "Closes the list"],
  ],

  // Lists
  ListGroup: [["Enter, Space", "Folds or unfolds the group, when collapsible"]],
  TreeRow: [
    ["→", "Unfolds a folded row"],
    ["←", "Folds an open row, or moves to its parent when already folded"],
  ],
  ColumnRow: [
    ["→", "Unfolds a folded row, in a tree"],
    ["←", "Folds an open row, or moves to its parent when already folded"],
  ],
  Board: [
    ["↑ ↓", "Moves to the card above or below"],
    ["← →", "Moves to the nearest card in the next column with cards"],
    [
      "Shift+↑ ↓ ← →",
      "Moves the card a place up or down, or to the next column",
    ],
    ["Enter, Space", "Opens the card"],
    ["Esc", "Cancels a pointer drag"],
  ],
  DragHandle: [
    ["Space", "Picks the item up"],
    ["↑ ↓ ← →", "Moves the picked-up item one place that way"],
    ["Space, Enter", "Puts the item down where it is"],
    ["Esc", "Puts the item back where it was picked up"],
  ],

  // Canvas
  CanvasSurface: [
    [
      "↑ ↓ ← →, Shift+↑ ↓ ← →",
      "Moves the view, from the ground; with Shift, further",
    ],
    ["+, −", "Zooms in or out around the middle"],
    ["0", "Goes to 100%"],
    ["F", "Fits everything in view"],
    ["Ctrl+A, ⌘A", "Selects every item"],
    ["Delete, Backspace", "Hands the selection to ondelete"],
  ],
  CanvasItem: [
    ["↑ ↓ ← →", "Moves to the nearest item that way"],
    ["Space", "Adds the item to the selection, or takes it out"],
    [
      "Shift+↑ ↓ ← →",
      "Moves the item and the selection it is in a grid step; let go of Shift to place it",
    ],
    [
      "Alt+Shift+↑ ↓ ← →",
      "Resizes a resizable item from its right and bottom edges",
    ],
    ["Enter", "Opens the item, with onopen"],
    ["Esc", "Puts a moving item back, or clears the selection"],
  ],
  CanvasFrame: [
    [
      "Tab",
      "Moves to a frame; the arrows go from item to item and skip frames",
    ],
    [
      "Shift+↑ ↓ ← →",
      "Moves the frame and what sits in it a grid step; let go of Shift to place them",
    ],
    ["Alt+Shift+↑ ↓ ← →", "Resizes the frame from its right and bottom edges"],
    ["Space", "Adds the frame to the selection, or takes it out"],
    ["Enter", "Opens the frame, with onopen"],
  ],
  CanvasToolbar: [
    ["← →", "Moves between its buttons"],
    ["Home, End", "Goes to its first or last button"],
    ["Space, Enter", "Presses a tool, or zooms"],
  ],
  CanvasConnector: [
    ["Tab", "Moves to a connector with an id, in page order"],
    ["Space", "Adds the connector to the selection, or takes it out"],
    ["Enter", "Opens the connector, with onopen"],
    ["Delete, Backspace", "Hands the selection to the surface's ondelete"],
    [
      "L, then ↑ ↓ ← →, Enter",
      "From an item, with onconnect: picks another item and connects to it; Esc cancels",
    ],
  ],

  // Charts
  ProgressRing: [
    ["Enter, Space", "Presses the ring, with onpress"],
    [
      "Shift+Enter, Context menu key",
      "Long-presses the ring, with onlongpress",
    ],
  ],
};
