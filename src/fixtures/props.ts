// The fewest props each exported component needs to render, shared by the
// tests that render every component: on the server and with extra attributes.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRawSnippet } from "svelte";

const src = join(dirname(fileURLToPath(import.meta.url)), "..");
const snippet = createRawSnippet(() => ({ render: () => "<span>x</span>" }));
const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const day = () => 0.5;

/** The fewest props each component needs, plus `open` for the overlays. */
export const props: Record<string, Record<string, unknown>> = {
  ProgressRing: { value: 0.5 },
  WeekdayBars: { label: "Days", values: [0.5, null, 1, 0, 0, 0, 0] },
  BarList: { label: "Hours", items: [{ id: "a", label: "A", value: 1 }] },
  Sparkbars: { label: "Week", values: [1, 2] },
  ProgressCount: { label: "Parts", value: 1, max: 2 },
  SlotMeter: { label: "Slots", value: 1, max: 2 },
  CapacityMeter: { label: "Work", value: 1, limit: 2 },
  EstimateBar: { label: "Time", value: 1, limit: 2 },
  DateField: { label: "Due", value: "2026-12-07", open: true },
  TimeField: { label: "Start", value: "09:30" },
  DurationPicker: { label: "Estimate", value: 60 },
  RelativeTime: { value: "2026-12-07T10:00:00Z" },
  YearGrid: { label: "Year", day },
  DayStrip: { label: "Day" },
  CalendarBlock: { title: "Design review", start: "10:00", end: "11:00" },
  CanvasSurface: { label: "Canvas" },
  CanvasItem: { id: "a", label: "Item", x: 0, y: 0, width: 120 },
  CanvasFrame: {
    id: "f",
    label: "Frame",
    x: 0,
    y: 0,
    width: 300,
    height: 200,
  },
  CanvasMinimap: {},
  CanvasToolbar: {},
  CanvasSelectionBar: {},
  CanvasConnector: { id: "l", from: { x: 0, y: 0 }, to: { x: 100, y: 50 } },
  TimeGrid: {
    label: "Calendar",
    dates: ["2026-12-07"],
    items: [{ id: "a", date: "2026-12-07", start: "09:00", minutes: 60 }],
    id: (item: { id: string }) => item.id,
    place: (item: { date: string; start: string; minutes: number }) => item,
    title: () => "Item",
  },
  MonthGrid: { label: "Month", day },
  HistoryStrip: { label: "History", day, weeks: 4 },
  Kbd: { keys: ["⌘", "K"] },
  Badge: { children: snippet },
  StatusDot: { state: "ok", label: "Online" },
  Stat: { label: "Done", value: 3 },
  Highlight: { text: "mica", ranges: [[0, 2]] },
  MediaThumbnail: { alt: "", duration: 75 },
  LinkChip: { href: "https://example.com/guide", label: "Guide" },
  EmptyState: { title: "Nothing yet" },
  Toaster: {},
  NewItemsPill: { count: 2, onclick: () => {} },
  Skeleton: {},
  SkeletonRows: {},
  Icon: { name: "check" },
  AppMark: { name: "Tasks" },
  IconChip: {},
  Select: { label: "Status", options, value: "a", open: true },
  ChipSet: { label: "Filters", children: snippet },
  FilterChip: { label: "Status", options, value: ["a"] },
  Button: { children: snippet },
  TextField: { label: "Name" },
  TagField: { label: "Tags", values: ["a"] },
  Field: { label: "Name", id: "mica-field-control", children: snippet },
  AccentPicker: { label: "Color" },
  RadioGroup: { label: "Pick", options },
  Slider: { label: "Volume", value: 3 },
  Checkbox: {},
  Switch: {},
  ToggleButton: { children: snippet },
  ToggleGroup: { label: "Align", items: options, value: "a" },
  SegmentedControl: { label: "View", options, value: "a" },
  Combobox: { label: "Project", options, open: true },
  Panel: { children: snippet, title: "Panel" },
  Card: { children: snippet },
  SplitView: { children: snippet, side: snippet, open: true },
  SidePanel: { children: snippet, title: "Side", open: true },
  Accordion: { items: [{ value: "a", label: "A" }], content: snippet },
  PageHeader: { title: "Page", breadcrumb: [{ label: "Home", href: "/" }] },
  Subhead: { title: "Section" },
  CardDisclosure: { done: 1, total: 2, label: "Steps" },
  ListRow: { children: snippet },
  ListGroup: { title: "Today", count: 2, children: snippet },
  ListDrag: { children: snippet },
  ListColumns: { columns: [{ id: "a", label: "A" }], children: snippet },
  // ColumnRow needs a ListColumns around it: see the harness below.
  ColumnRow: {},
  Board: {
    columns: [{ key: "a", title: "A", items: [{ id: "1" }] }],
    id: (item: { id: string }) => item.id,
    card: snippet,
  },
  DragHandle: {},
  TreeRow: { children: snippet },
  Tabs: { label: "Tabs", tabs: options, panel: snippet },
  Sidebar: { children: snippet },
  NavSection: { children: snippet, title: "Section" },
  NavItem: { label: "Inbox" },
  TabBar: { tabs: options, icon: snippet },
  Switcher: { label: "Switch", items: options, value: "a", open: true },
  Menu: {
    label: "Actions",
    items: [{ label: "Open", onselect: () => {} }],
    trigger: snippet,
    open: true,
  },
  Sheet: { children: snippet, title: "Sheet", open: true },
  Dialog: { title: "Dialog", open: true },
  ConfirmDialog: {
    title: "Delete Garden?",
    confirm: "Delete space",
    onconfirm: () => {},
    open: true,
  },
  Popover: { trigger: snippet, children: snippet, open: true },
  Tooltip: { content: "Tip", trigger: snippet, open: true },
  CommandPalette: {
    commands: [{ id: "a", label: "New task", run: () => {} }],
    open: true,
    hints: true,
  },
  StatusIcon: { status: "in_progress" },
  PriorityIcon: { priority: 1 },
  ProgressBar: { value: 3, max: 10, label: "Progress" },
  TimerBar: { since: 0, title: "Work", tag: "ENG-1", onstop: () => {} },
  TimerToggle: { running: true, label: "Timer" },
  ParentLine: { tag: "OPS-3", title: "Move" },
};

/** Every component a group exports, by name, as the docs site finds them. */
export function exported(): string[] {
  const names: string[] = [];
  for (const group of readdirSync(src)) {
    let index: string;
    try {
      index = readFileSync(join(src, group, "index.ts"), "utf8");
    } catch {
      continue;
    }
    for (const match of index.matchAll(/default as (\w+)[^}]*\}\s*from/g))
      names.push(match[1]!);
  }
  return names;
}
