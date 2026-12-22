import type { Component } from "svelte";
import AccentPickerDemo from "./AccentPickerDemo.svelte";
import AccentsDemo from "./AccentsDemo.svelte";
import AccordionDemo from "./AccordionDemo.svelte";
import AppAccentDemo from "./AppAccentDemo.svelte";
import AppFrameDemo from "./AppFrameDemo.svelte";
import BadgeDemo from "./BadgeDemo.svelte";
import BarListDemo from "./BarListDemo.svelte";
import CapacityDemo from "./CapacityDemo.svelte";
import EstimateDemo from "./EstimateDemo.svelte";
import BoardDemo from "./BoardDemo.svelte";
import ButtonDemo from "./ButtonDemo.svelte";
import CardDemo from "./CardDemo.svelte";
import CheckboxDemo from "./CheckboxDemo.svelte";
import ColorsDemo from "./ColorsDemo.svelte";
import ColumnsDemo from "./ColumnsDemo.svelte";
import ComboboxDemo from "./ComboboxDemo.svelte";
import ConfirmDialogDemo from "./ConfirmDialogDemo.svelte";
import CalendarBlockDemo from "./CalendarBlockDemo.svelte";
import CanvasSurfaceDemo from "./CanvasSurfaceDemo.svelte";
import CanvasItemDemo from "./CanvasItemDemo.svelte";
import CanvasDetailDemo from "./CanvasDetailDemo.svelte";
import CanvasConnectorDemo from "./CanvasConnectorDemo.svelte";
import CanvasFrameDemo from "./CanvasFrameDemo.svelte";
import CanvasMinimapDemo from "./CanvasMinimapDemo.svelte";
import CanvasToolbarDemo from "./CanvasToolbarDemo.svelte";
import CanvasSelectionBarDemo from "./CanvasSelectionBarDemo.svelte";
import DateDemo from "./DateDemo.svelte";
import TimeGridDemo from "./TimeGridDemo.svelte";
import DurationDemo from "./DurationDemo.svelte";
import DayStripDemo from "./DayStripDemo.svelte";
import DialogDemo from "./DialogDemo.svelte";
import DisclosureDemo from "./DisclosureDemo.svelte";
import DotDemo from "./DotDemo.svelte";
import EmptyDemo from "./EmptyDemo.svelte";
import FieldDemo from "./FieldDemo.svelte";
import FilterChipDemo from "./FilterChipDemo.svelte";
import HeaderDemo from "./HeaderDemo.svelte";
import HighlightDemo from "./HighlightDemo.svelte";
import HistoryDemo from "./HistoryDemo.svelte";
import IconChipDemo from "./IconChipDemo.svelte";
import IconDemo from "./IconDemo.svelte";
import KbdDemo from "./KbdDemo.svelte";
import LinkChipDemo from "./LinkChipDemo.svelte";
import ListDemo from "./ListDemo.svelte";
import ListDragDemo from "./ListDragDemo.svelte";
import MediaThumbnailDemo from "./MediaThumbnailDemo.svelte";
import MenuCheckDemo from "./MenuCheckDemo.svelte";
import MenuDemo from "./MenuDemo.svelte";
import MonthGridDemo from "./MonthGridDemo.svelte";
import PaletteDemo from "./PaletteDemo.svelte";
import NewItemsDemo from "./NewItemsDemo.svelte";
import PageTransitionDemo from "./PageTransitionDemo.svelte";
import PanelDemo from "./PanelDemo.svelte";
import PopoverDemo from "./PopoverDemo.svelte";
import ParentLineDemo from "./ParentLineDemo.svelte";
import ProgressCountDemo from "./ProgressCountDemo.svelte";
import ProgressDemo from "./ProgressDemo.svelte";
import ProseDemo from "./ProseDemo.svelte";
import QuickAddDemo from "./QuickAddDemo.svelte";
import RelativeTimeDemo from "./RelativeTimeDemo.svelte";
import RadioDemo from "./RadioDemo.svelte";
import SegmentedDemo from "./SegmentedDemo.svelte";
import SelectDemo from "./SelectDemo.svelte";
import SheetDemo from "./SheetDemo.svelte";
import SidebarDemo from "./SidebarDemo.svelte";
import SkeletonDemo from "./SkeletonDemo.svelte";
import SliderDemo from "./SliderDemo.svelte";
import SlotMeterDemo from "./SlotMeterDemo.svelte";
import SparkbarsDemo from "./SparkbarsDemo.svelte";
import SplitDemo from "./SplitDemo.svelte";
import StatusDemo from "./StatusDemo.svelte";
import SwitchDemo from "./SwitchDemo.svelte";
import SwitcherDemo from "./SwitcherDemo.svelte";
import TabBarDemo from "./TabBarDemo.svelte";
import TabsDemo from "./TabsDemo.svelte";
import TagFieldDemo from "./TagFieldDemo.svelte";
import TextFieldDemo from "./TextFieldDemo.svelte";
import TimerDemo from "./TimerDemo.svelte";
import ToastDemo from "./ToastDemo.svelte";
import ToggleDemo from "./ToggleDemo.svelte";
import ToggleGroupDemo from "./ToggleGroupDemo.svelte";
import TooltipDemo from "./TooltipDemo.svelte";
import TreeDemo from "./TreeDemo.svelte";
import TypeDemo from "./TypeDemo.svelte";
import WeekdayDemo from "./WeekdayDemo.svelte";
import YearDemo from "./YearDemo.svelte";

export type Entry = {
  id: string;
  name: string;
  demo: Component;
  /** The exported components this entry shows, for usage and props. */
  components: string[];
};
export type Group = {
  /** The folder in src/ and the subpath, as in `mica/inputs`. */
  id: string;
  name: string;
  about: string;
  entries: Entry[];
};

const e = (
  id: string,
  name: string,
  demo: Component,
  components: string[] = [],
): Entry => ({ id, name, demo, components });

/** Every demo, in the groups of src/. `id` names its page: /<group>/<id>/. */
export const groups: Group[] = [
  {
    id: "foundations",
    name: "Foundations",
    about: "Color, type and the accent each app sets.",
    entries: [
      e("colors", "Colors", ColorsDemo),
      e("accents", "Accents", AccentsDemo),
      e("app-accent", "App accent", AppAccentDemo),
      e("type", "Type", TypeDemo),
      e("prose", "Prose", ProseDemo),
    ],
  },
  {
    id: "inputs",
    name: "Inputs",
    about: "Buttons, toggles, choice controls and text entry.",
    entries: [
      e("button", "Button", ButtonDemo, ["Button"]),
      e("toggle-button", "ToggleButton", ToggleDemo, ["ToggleButton"]),
      e("toggle-group", "ToggleGroup", ToggleGroupDemo, ["ToggleGroup"]),
      e("segmented-control", "SegmentedControl", SegmentedDemo, [
        "SegmentedControl",
      ]),
      e("filter-chip", "FilterChip and ChipSet", FilterChipDemo, [
        "FilterChip",
        "ChipSet",
      ]),
      e("text-field", "TextField", TextFieldDemo, ["TextField"]),
      e("tag-field", "TagField", TagFieldDemo, ["TagField"]),
      e("field", "Field", FieldDemo, ["Field"]),
      e("select", "Select", SelectDemo, ["Select"]),
      e("combobox", "Combobox", ComboboxDemo, ["Combobox"]),
      e("checkbox", "Checkbox", CheckboxDemo, ["Checkbox"]),
      e("switch", "Switch", SwitchDemo, ["Switch"]),
      e("radio-group", "RadioGroup", RadioDemo, ["RadioGroup"]),
      e("accent-picker", "AccentPicker", AccentPickerDemo, ["AccentPicker"]),
      e("slider", "Slider", SliderDemo, ["Slider"]),
    ],
  },
  {
    id: "datetime",
    name: "Date and time",
    about: "Dates, times, durations and calendar grids.",
    entries: [
      e("date-field", "DateField and TimeField", DateDemo, [
        "DateField",
        "TimeField",
      ]),
      e("duration-picker", "DurationPicker", DurationDemo, ["DurationPicker"]),
      e("relative-time", "RelativeTime", RelativeTimeDemo, ["RelativeTime"]),
      e("day-strip", "DayStrip", DayStripDemo, ["DayStrip"]),
      e("month-grid", "MonthGrid", MonthGridDemo, ["MonthGrid"]),
      e("year-grid", "YearGrid", YearDemo, ["YearGrid"]),
      e("history-strip", "HistoryStrip", HistoryDemo, ["HistoryStrip"]),
      e("calendar-block", "CalendarBlock", CalendarBlockDemo, [
        "CalendarBlock",
      ]),
      e("time-grid", "TimeGrid", TimeGridDemo, ["TimeGrid"]),
    ],
  },
  {
    id: "overlays",
    name: "Overlays",
    about:
      "Dialogs, sheets, popovers, tooltips, menus and the command palette.",
    entries: [
      e("dialog", "Dialog", DialogDemo, ["Dialog"]),
      e("confirm-dialog", "ConfirmDialog", ConfirmDialogDemo, [
        "ConfirmDialog",
      ]),
      e("quick-add", "Dialog: headerless", QuickAddDemo),
      e("sheet", "Sheet", SheetDemo, ["Sheet"]),
      e("popover", "Popover", PopoverDemo, ["Popover"]),
      e("tooltip", "Tooltip", TooltipDemo, ["Tooltip"]),
      e("menu", "Menu", MenuDemo, ["Menu"]),
      e("menu-checkable", "Menu: checkable items", MenuCheckDemo),
      e("command-palette", "CommandPalette", PaletteDemo, ["CommandPalette"]),
    ],
  },
  {
    id: "layout",
    name: "Layout",
    about: "Panels, cards, split views, headers and disclosures.",
    entries: [
      e("panel", "Panel", PanelDemo, ["Panel"]),
      e("app-frame", "App frame", AppFrameDemo),
      e("card", "Card", CardDemo, ["Card"]),
      e("split-view", "SplitView and SidePanel", SplitDemo, [
        "SplitView",
        "SidePanel",
      ]),
      e("page-header", "PageHeader and Subhead", HeaderDemo, [
        "PageHeader",
        "Subhead",
      ]),
      e("accordion", "Accordion", AccordionDemo, ["Accordion"]),
      e("card-disclosure", "CardDisclosure", DisclosureDemo, [
        "CardDisclosure",
      ]),
    ],
  },
  {
    id: "navigation",
    name: "Navigation",
    about: "Sidebars, nav items, tabs, switchers and page transitions.",
    entries: [
      e("sidebar", "Sidebar, NavSection and NavItem", SidebarDemo, [
        "Sidebar",
        "NavSection",
        "NavItem",
      ]),
      e("tabs", "Tabs", TabsDemo, ["Tabs"]),
      e("tab-bar", "TabBar", TabBarDemo, ["TabBar"]),
      e("switcher", "Switcher", SwitcherDemo, ["Switcher"]),
      e("page-transition", "Page transitions", PageTransitionDemo),
    ],
  },
  {
    id: "lists",
    name: "Lists",
    about: "Rows, grouped and column lists, trees and boards.",
    entries: [
      e("list-row", "ListRow and ListGroup", ListDemo, [
        "ListRow",
        "ListGroup",
      ]),
      e("list-columns", "ListColumns and ColumnRow", ColumnsDemo, [
        "ListColumns",
        "ColumnRow",
      ]),
      e("list-drag", "ListDrag", ListDragDemo, ["ListDrag"]),
      e("tree-row", "TreeRow", TreeDemo, ["TreeRow"]),
      e("board", "Board and DragHandle", BoardDemo, ["Board", "DragHandle"]),
    ],
  },
  {
    id: "display",
    name: "Display",
    about:
      "Badges, keys, stats, status dots, media, link chips and highlights.",
    entries: [
      e("badge", "Badge", BadgeDemo, ["Badge"]),
      e("kbd", "Kbd", KbdDemo, ["Kbd"]),
      e("status-dot", "StatusDot and Stat", DotDemo, ["StatusDot", "Stat"]),
      e("media-thumbnail", "MediaThumbnail", MediaThumbnailDemo, [
        "MediaThumbnail",
      ]),
      e("link-chip", "LinkChip", LinkChipDemo, ["LinkChip"]),
      e("highlight", "Highlight", HighlightDemo, ["Highlight"]),
    ],
  },
  {
    id: "feedback",
    name: "Feedback",
    about: "Toasts, empty states, skeletons and new-item pills.",
    entries: [
      e("toast", "Toaster and toast", ToastDemo, ["Toaster"]),
      e("empty-state", "EmptyState", EmptyDemo, ["EmptyState"]),
      e("skeleton", "Skeleton and SkeletonRows", SkeletonDemo, [
        "Skeleton",
        "SkeletonRows",
      ]),
      e("new-items", "NewItemsPill", NewItemsDemo, ["NewItemsPill"]),
    ],
  },
  {
    id: "charts",
    name: "Charts",
    about: "Progress, meters and small bar charts.",
    entries: [
      e("progress", "ProgressBar and ProgressRing", ProgressDemo, [
        "ProgressBar",
        "ProgressRing",
      ]),
      e("progress-count", "ProgressCount", ProgressCountDemo, [
        "ProgressCount",
      ]),
      e("slot-meter", "SlotMeter", SlotMeterDemo, ["SlotMeter"]),
      e("capacity-meter", "CapacityMeter", CapacityDemo, ["CapacityMeter"]),
      e("estimate-bar", "EstimateBar", EstimateDemo, ["EstimateBar"]),
      e("weekday-bars", "WeekdayBars", WeekdayDemo, ["WeekdayBars"]),
      e("bar-list", "BarList", BarListDemo, ["BarList"]),
      e("sparkbars", "Sparkbars", SparkbarsDemo, ["Sparkbars"]),
    ],
  },
  {
    id: "icons",
    name: "Icons",
    about: "Icons, icon chips and app marks.",
    entries: [
      e("icons", "Icon and AppMark", IconDemo, ["Icon", "AppMark"]),
      e("icon-chip", "IconChip", IconChipDemo, ["IconChip"]),
    ],
  },
  {
    id: "patterns",
    name: "Patterns",
    about:
      "Patterns for tracked items (tasks, issues, requests): status, priority, parent line and timers.",
    entries: [
      e("status-icon", "StatusIcon and PriorityIcon", StatusDemo, [
        "StatusIcon",
        "PriorityIcon",
      ]),
      e("parent-line", "ParentLine", ParentLineDemo, ["ParentLine"]),
      e("timer-bar", "TimerBar and TimerToggle", TimerDemo, [
        "TimerBar",
        "TimerToggle",
      ]),
    ],
  },
  {
    id: "canvas",
    name: "Canvas",
    about:
      "A plane of items to pan, zoom and arrange. Opt-in: import it from mica/canvas.",
    entries: [
      e("canvas-surface", "CanvasSurface", CanvasSurfaceDemo, [
        "CanvasSurface",
      ]),
      e("canvas-item", "CanvasItem", CanvasItemDemo, ["CanvasItem"]),
      e("canvas-connector", "CanvasConnector", CanvasConnectorDemo, [
        "CanvasConnector",
      ]),
      e("canvas-frame", "CanvasFrame", CanvasFrameDemo, ["CanvasFrame"]),
      e("canvas-minimap", "CanvasMinimap", CanvasMinimapDemo, [
        "CanvasMinimap",
      ]),
      e("canvas-toolbar", "CanvasToolbar", CanvasToolbarDemo, [
        "CanvasToolbar",
      ]),
      e("canvas-selection-bar", "CanvasSelectionBar", CanvasSelectionBarDemo, [
        "CanvasSelectionBar",
      ]),
      e("canvas-detail", "Detail levels", CanvasDetailDemo),
    ],
  },
];
