// Every component renders on the server: nothing touches window, document or
// navigator when mica is imported or during the first render. Node has no
// window or document, so reading either throws unless guarded; it has a
// navigator of its own, so that one is a trap here that throws when read.
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRawSnippet, type Component } from "svelte";
import { render } from "svelte/server";
import { beforeAll, describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const snippet = createRawSnippet(() => ({ render: () => "<span>x</span>" }));
const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const day = () => 0.5;

/** The fewest props each component needs, plus `open` for the overlays. */
const props: Record<string, Record<string, unknown>> = {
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
  MonthGrid: { label: "Month", day },
  HistoryStrip: { label: "History", day, weeks: 4 },
  Kbd: { keys: ["⌘", "K"] },
  Badge: { children: snippet },
  StatusDot: { state: "ok", label: "Online" },
  Stat: { label: "Done", value: 3 },
  Highlight: { text: "mica", query: "mi" },
  MediaThumbnail: { alt: "", duration: 75 },
  EmptyState: { title: "Nothing yet" },
  Toaster: {},
  NewItemsPill: { count: 2, onclick: () => {} },
  Skeleton: {},
  SkeletonRows: {},
  Icon: { name: "check" },
  AppMark: { name: "Tasks" },
  IconChip: {},
  Select: { label: "Status", options, value: "a", open: true },
  Button: { children: snippet },
  TextField: { label: "Name" },
  TagField: { label: "Tags", values: ["a"] },
  Field: { label: "Name", children: snippet },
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
  Tooltip: { content: "Tip", trigger: snippet },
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
function exported(): string[] {
  const names: string[] = [];
  for (const group of readdirSync(here)) {
    let index: string;
    try {
      index = readFileSync(join(here, group, "index.ts"), "utf8");
    } catch {
      continue;
    }
    for (const match of index.matchAll(/default as (\w+)[^}]*\}\s*from/g))
      names.push(match[1]!);
  }
  return names;
}

let mica: Record<string, unknown>;

beforeAll(async () => {
  Object.defineProperty(globalThis, "navigator", {
    configurable: true,
    get() {
      throw new Error("navigator read on the server");
    },
  });
  // Imported only now, so the trap is set before mica's modules run.
  mica = await import("./index");
});

describe("server rendering", () => {
  it("has props for every exported component", () => {
    expect(exported().sort()).toEqual(Object.keys(props).sort());
  });

  it("renders every component with svelte/server without throwing", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
    for (const name of exported()) {
      if (name === "ColumnRow") continue;
      const component = mica[name] as Component<Record<string, unknown>>;
      expect(component, name).toBeTypeOf("function");
      let html = "";
      expect(() => {
        html = render(component, { props: props[name]! }).body;
      }, name).not.toThrow();
      expect(html, name).not.toBe("");
    }
  });

  it("renders a ColumnRow inside its ListColumns", async () => {
    const { default: Harness } =
      await import("./lists/fixtures/ColumnsHarness.svelte");
    expect(render(Harness).body).toContain("Opaque panel");
  });

  it("imports the toast store without touching the page", async () => {
    const { toast, toasts, dismiss } = await import("./feedback/toast.svelte");
    const id = toast("Saved");
    expect(toasts.map((t) => t.text)).toEqual(["Saved"]);
    dismiss(id);
    expect(toasts).toHaveLength(0);
  });
});
