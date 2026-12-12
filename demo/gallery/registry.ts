import type { Component } from "svelte";
import AccordionDemo from "./AccordionDemo.svelte";
import AppAccentDemo from "./AppAccentDemo.svelte";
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
import DateDemo from "./DateDemo.svelte";
import DurationDemo from "./DurationDemo.svelte";
import DayStripDemo from "./DayStripDemo.svelte";
import DialogDemo from "./DialogDemo.svelte";
import DisclosureDemo from "./DisclosureDemo.svelte";
import DotDemo from "./DotDemo.svelte";
import EmptyDemo from "./EmptyDemo.svelte";
import FieldDemo from "./FieldDemo.svelte";
import HeaderDemo from "./HeaderDemo.svelte";
import HighlightDemo from "./HighlightDemo.svelte";
import HistoryDemo from "./HistoryDemo.svelte";
import IconChipDemo from "./IconChipDemo.svelte";
import IconDemo from "./IconDemo.svelte";
import KbdDemo from "./KbdDemo.svelte";
import ListDemo from "./ListDemo.svelte";
import MediaThumbnailDemo from "./MediaThumbnailDemo.svelte";
import MenuCheckDemo from "./MenuCheckDemo.svelte";
import MenuDemo from "./MenuDemo.svelte";
import MonthGridDemo from "./MonthGridDemo.svelte";
import PaletteDemo from "./PaletteDemo.svelte";
import NewItemsDemo from "./NewItemsDemo.svelte";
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

export type Entry = { id: string; name: string; demo: Component };
export type Group = { name: string; entries: Entry[] };

const e = (id: string, name: string, demo: Component): Entry => ({
  id,
  name,
  demo,
});

/** Every component, grouped as in the sidebar. `id` is the ?c= value. */
export const groups: Group[] = [
  {
    name: "Foundations",
    entries: [
      e("colors", "Colors", ColorsDemo),
      e("app-accent", "App accent", AppAccentDemo),
      e("type", "Type", TypeDemo),
      e("icons", "Icons and AppMark", IconDemo),
      e("icon-chip", "IconChip", IconChipDemo),
      e("prose", "Prose", ProseDemo),
    ],
  },
  {
    name: "Actions",
    entries: [
      e("button", "Button", ButtonDemo),
      e("toggle-button", "ToggleButton", ToggleDemo),
      e("toggle-group", "ToggleGroup", ToggleGroupDemo),
      e("menu", "Menu", MenuDemo),
      e("menu-checkable", "Menu: checkable items", MenuCheckDemo),
      e("command-palette", "CommandPalette", PaletteDemo),
      e("kbd", "Kbd", KbdDemo),
    ],
  },
  {
    name: "Inputs",
    entries: [
      e("text-field", "TextField", TextFieldDemo),
      e("highlight", "TextField highlights", HighlightDemo),
      e("tag-field", "TagField", TagFieldDemo),
      e("field", "Field", FieldDemo),
      e("select", "Select", SelectDemo),
      e("combobox", "Combobox", ComboboxDemo),
      e("checkbox", "Checkbox", CheckboxDemo),
      e("switch", "Switch", SwitchDemo),
      e("radio-group", "RadioGroup", RadioDemo),
      e("segmented-control", "SegmentedControl", SegmentedDemo),
      e("slider", "Slider", SliderDemo),
      e("date-field", "DateField and TimeField", DateDemo),
      e("duration-picker", "DurationPicker", DurationDemo),
    ],
  },
  {
    name: "Overlays",
    entries: [
      e("dialog", "Dialog", DialogDemo),
      e("quick-add", "Dialog: headerless", QuickAddDemo),
      e("popover", "Popover", PopoverDemo),
      e("sheet", "Sheet", SheetDemo),
      e("split-view", "SplitView and SidePanel", SplitDemo),
      e("panel", "Panel", PanelDemo),
      e("toast", "Toast", ToastDemo),
      e("tooltip", "Tooltip", TooltipDemo),
    ],
  },
  {
    name: "Lists and boards",
    entries: [
      e("list-row", "ListRow and ListGroup", ListDemo),
      e("list-columns", "ListColumns and ColumnRow", ColumnsDemo),
      e("tree-row", "TreeRow", TreeDemo),
      e("new-items", "NewItemsPill", NewItemsDemo),
      e("card", "Card", CardDemo),
      e("media-thumbnail", "MediaThumbnail", MediaThumbnailDemo),
      e("board", "Board", BoardDemo),
      e("card-disclosure", "CardDisclosure", DisclosureDemo),
      e("accordion", "Accordion", AccordionDemo),
      e("parent-line", "ParentLine", ParentLineDemo),
    ],
  },
  {
    name: "Navigation",
    entries: [
      e("page-header", "PageHeader and Subhead", HeaderDemo),
      e("sidebar", "Sidebar", SidebarDemo),
      e("tabs", "Tabs", TabsDemo),
      e("tab-bar", "TabBar", TabBarDemo),
    ],
  },
  {
    name: "Status and data",
    entries: [
      e("badge", "Badge", BadgeDemo),
      e("status-icon", "StatusIcon and PriorityIcon", StatusDemo),
      e("status-dot", "StatusDot and Stat", DotDemo),
      e("progress", "ProgressBar and ProgressRing", ProgressDemo),
      e("progress-count", "ProgressCount", ProgressCountDemo),
      e("slot-meter", "SlotMeter", SlotMeterDemo),
      e("capacity-meter", "CapacityMeter", CapacityDemo),
      e("estimate-bar", "EstimateBar", EstimateDemo),
      e("timer-bar", "TimerBar", TimerDemo),
      e("year-grid", "YearGrid", YearDemo),
      e("day-strip", "DayStrip", DayStripDemo),
      e("month-grid", "MonthGrid", MonthGridDemo),
      e("history-strip", "HistoryStrip", HistoryDemo),
      e("weekday-bars", "WeekdayBars", WeekdayDemo),
      e("bar-list", "BarList", BarListDemo),
      e("sparkbars", "Sparkbars", SparkbarsDemo),
      e("relative-time", "RelativeTime", RelativeTimeDemo),
      e("empty-state", "EmptyState", EmptyDemo),
      e("skeleton", "Skeleton and SkeletonRows", SkeletonDemo),
    ],
  },
];
