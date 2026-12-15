// Every component passes extra attributes (id, data-*, aria-* and the rest)
// to the element that carries its `mica-<name>` class, so apps can test,
// label and hook into any of them. Fields pass them to their native control,
// inside that element, so `name`, `autocomplete` and the like work.
import { cleanup, render, waitFor } from "@testing-library/svelte";
import type { Component } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import { exported, props } from "./fixtures/props";
import * as mica from "./index";
import ColumnRowAttrs from "./lists/fixtures/ColumnRowAttrs.svelte";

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
  "AppMark",
  "Badge",
  "BarList",
  "CapacityMeter",
  "DurationPicker",
  "EmptyState",
  "EstimateBar",
  // Takes every attribute on its root but `id`, which names its control.
  "Field",
  "Highlight",
  "Icon",
  "IconChip",
  "Kbd",
  "MediaThumbnail",
  "NewItemsPill",
  "ParentLine",
  "PriorityIcon",
  "ProgressBar",
  "ProgressCount",
  "ProgressRing",
  "SidePanel",
  "Skeleton",
  "SkeletonRows",
  "SlotMeter",
  "Sparkbars",
  "Stat",
  "StatusDot",
  "StatusIcon",
  "TimerBar",
  "Toaster",
  "WeekdayBars",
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

/** Components that need others around them render in a fixture. */
const fixtures: Record<string, unknown> = { ColumnRow: ColumnRowAttrs };

async function check(name: string) {
  const component = (fixtures[name] ??
    (mica as Record<string, unknown>)[name]) as Component<
    Record<string, unknown>
  >;
  // A component whose own `id` prop means something else (Board's item ids)
  // takes every other attribute.
  const idTaken = "id" in props[name]!;
  const { id, ...others } = attrs;
  render(component, {
    props: { ...props[name], ...(idTaken ? others : attrs) },
  });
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
}
