// Every component passes extra attributes (id, data-*, aria-* and the rest)
// to the element that carries its `mica-<name>` class, so apps can test,
// label and hook into any of them. Fields pass them to their native control,
// inside that element, so `name`, `autocomplete` and the like work.
import { cleanup, render, waitFor } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { exported, props } from "./fixtures/props";
import * as mica from "./index";

const attrs = {
  id: "mica-attr-test",
  "data-test": "passed",
  "aria-describedby": "mica-attr-note",
};

/**
 * Components that still drop attributes. Their test is expected to fail, so
 * each fix has to take its name out here.
 */
const todo = new Set<string>([
  "Accordion",
  "AppMark",
  "Badge",
  "BarList",
  "Board",
  "CapacityMeter",
  "CardDisclosure",
  "Checkbox",
  "ColumnRow",
  "Combobox",
  "CommandPalette",
  "ConfirmDialog",
  "DateField",
  "DayStrip",
  "Dialog",
  "DragHandle",
  "DurationPicker",
  "EmptyState",
  "EstimateBar",
  "Field",
  "Highlight",
  "HistoryStrip",
  "Icon",
  "IconChip",
  "Kbd",
  "ListColumns",
  "ListGroup",
  "MediaThumbnail",
  "Menu",
  "MonthGrid",
  "NavItem",
  "NavSection",
  "NewItemsPill",
  "PageHeader",
  "Panel",
  "ParentLine",
  "Popover",
  "PriorityIcon",
  "ProgressBar",
  "ProgressCount",
  "ProgressRing",
  "RadioGroup",
  "RelativeTime",
  "SegmentedControl",
  "Select",
  "Sheet",
  "SidePanel",
  "Sidebar",
  "Skeleton",
  "SkeletonRows",
  "Slider",
  "SlotMeter",
  "Sparkbars",
  "SplitView",
  "Stat",
  "StatusDot",
  "StatusIcon",
  "Subhead",
  "Switch",
  "Switcher",
  "TabBar",
  "Tabs",
  "TagField",
  "TextField",
  "TimeField",
  "TimerBar",
  "Toaster",
  "ToggleButton",
  "ToggleGroup",
  "Tooltip",
  "WeekdayBars",
  "YearGrid",
]);

const kebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

afterEach(cleanup);

describe("attributes pass through", () => {
  const names = exported().sort();

  it("lists only exported components as to do", () => {
    for (const name of todo) expect(names, name).toContain(name);
  });

  for (const name of names)
    (todo.has(name) ? it.fails : it)(name, () => check(name));
});

async function check(name: string) {
  const component = (mica as Record<string, unknown>)[name] as Component<
    Record<string, unknown>
  >;
  render(component, { props: { ...props[name], ...attrs } });
  const root = await waitFor(() => {
    const el = document.querySelector(`.mica-${kebab(name)}`);
    if (!el) throw new Error(`no .mica-${kebab(name)}`);
    return el;
  });
  const el = document.getElementById(attrs.id);
  expect(el, "id").not.toBeNull();
  expect(el === root || root.contains(el), "inside the root").toBe(true);
  expect(el!.getAttribute("data-test")).toBe("passed");
  expect(el!.getAttribute("aria-describedby")).toBe("mica-attr-note");
}
