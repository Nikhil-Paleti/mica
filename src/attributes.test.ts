// Every component passes extra attributes (id, data-*, aria-* and the rest)
// to the element that carries its `mica-<name>` class, so apps can test,
// label and hook into any of them. Fields pass them to their native control,
// inside that element, so `name`, `autocomplete` and the like work.
// Every component also takes `class` as a string, array or object, on that
// root, and binds `ref` to the element its attributes land on.
import { cleanup, render, waitFor } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { exported, props } from "./fixtures/props";
import * as mica from "./index";
import SidePanelAttrs from "./layout/fixtures/SidePanelAttrs.svelte";
import ColumnRowAttrs from "./lists/fixtures/ColumnRowAttrs.svelte";
import BindRef from "./fixtures/BindRef.svelte";

const attrs = {
  id: "mica-attr-test",
  "data-test": "passed",
  "aria-describedby": "mica-attr-note",
};

const kebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

afterEach(cleanup);

describe("attributes pass through", () => {
  for (const name of exported().sort()) it(name, () => check(name));
});

/**
 * Components that don't yet take an array or object `class` or bind `ref`.
 * Their test is expected to fail, so each fix has to take its name out here.
 */
const todo = new Set<string>([
  "Accordion",
  "AppMark",
  "Badge",
  "BarList",
  "Board",
  "Button",
  "CapacityMeter",
  "Card",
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
  "ListRow",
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
  "TimerToggle",
  "Toaster",
  "ToggleButton",
  "ToggleGroup",
  "Tooltip",
  "TreeRow",
  "WeekdayBars",
  "YearGrid",
]);

describe("class and ref", () => {
  const names = exported().sort();

  it("lists only exported components as to do", () => {
    for (const name of todo) expect(names, name).toContain(name);
  });

  for (const name of names)
    (todo.has(name) ? it.fails : it)(name, () => check(name, true));
});

/** Components that need others around them render in a fixture. */
const fixtures: Record<string, unknown> = {
  ColumnRow: ColumnRowAttrs,
  SidePanel: SidePanelAttrs,
};

async function check(name: string, classAndRef = false) {
  const component = (fixtures[name] ??
    (mica as Record<string, unknown>)[name]) as Component<
    Record<string, unknown>
  >;
  // A component whose own `id` prop means something else (Board's item ids,
  // Field's control) takes every other attribute.
  const idTaken = "id" in props[name]!;
  const { id, ...others } = attrs;
  const given = { ...props[name], ...(idTaken ? others : attrs) };
  let ref: unknown = null;
  if (classAndRef)
    render(BindRef, {
      props: {
        ...given,
        component,
        onref: (value: unknown) => (ref = value),
        class: [
          "mica-class-test",
          { "mica-class-on": true, "mica-class-off": false },
        ],
      },
    });
  else render(component, { props: given });
  const root = await waitFor(() => {
    const el = document.querySelector(`.mica-${kebab(name)}`);
    if (!el) throw new Error(`no .mica-${kebab(name)}`);
    return el;
  });
  const el = idTaken
    ? document.querySelector('[data-test="passed"]')
    : document.getElementById(id);
  expect(el, "id").not.toBeNull();
  expect(el === root || root.contains(el), "inside the root").toBe(true);
  expect(el!.getAttribute("data-test")).toBe("passed");
  expect(el!.getAttribute("aria-describedby")).toBe("mica-attr-note");
  if (!classAndRef) return;
  expect(root.classList.contains("mica-class-test"), "class array").toBe(true);
  expect(root.classList.contains("mica-class-on"), "class object").toBe(true);
  expect(root.classList.contains("mica-class-off"), "class object").toBe(false);
  await waitFor(() => expect(ref, "ref").toBe(el));
}
