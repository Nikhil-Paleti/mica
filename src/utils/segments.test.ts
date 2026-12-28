import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import SegmentedControl from "../inputs/SegmentedControl.svelte";
import ToggleGroup from "../inputs/ToggleGroup.svelte";

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "segments.css"),
  "utf8",
);
/** The declarations of a rule, by its selector. */
const rule = (selector: string) => {
  const start = css.indexOf(`  ${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
};

describe("connected buttons", () => {
  it("have Material's shapes: 8 inside (4 small), 4 pressed, round picked", () => {
    expect(rule(".mica-segments")).toContain("gap: 2px");
    expect(rule(".mica-segments")).toContain("inner: var(--mica-shape-small)");
    expect(rule(".mica-segments.sm")).toContain(
      "inner: var(--mica-shape-extra-small)",
    );
    expect(rule(".mica-segment:active:not(:disabled)")).toContain(
      "radius: var(--mica-shape-extra-small)",
    );
    const picked = rule(
      '.mica-segment:is([data-state="checked"], [data-state="on"])',
    );
    expect(picked).toContain("radius: var(--segment-round)");
    expect(picked).toContain("container: var(--mica-secondary)");
  });

  it("give up the space at their sides before a label is cut", () => {
    expect(rule(".mica-segment")).toContain("padding: 0 var(--segment-tight)");
    expect(rule(".mica-segment > :first-child")).toMatch(
      /max\(\s*2 \* \(var\(--segment-space\) - var\(--segment-tight\)\) - 100%,\s*0px\s*\)/,
    );
  });

  const icon = (el: HTMLElement) => el.querySelector("svg path");

  it("SegmentedControl checks the picked one only when it has no icon", () => {
    const options = [
      { value: "a", label: "Alpha" },
      { value: "b", label: "Beta" },
    ];
    render(SegmentedControl, { props: { options, value: "a", label: "Pick" } });
    const picked = screen.getByRole("radio", { name: "Alpha" });
    expect(picked).toHaveClass("mica-segment");
    expect(icon(picked)).not.toBeNull();
    expect(icon(screen.getByRole("radio", { name: "Beta" }))).toBeNull();
  });

  it("ToggleGroup keeps an item's icon, filled when it is on", () => {
    const items = [
      { value: "star", label: "Star", icon: "star" as const },
      { value: "flag", label: "Flag", icon: "flag" as const },
    ];
    const draw = (value: string) => {
      const { unmount } = render(ToggleGroup, {
        props: { items, value, label: "Marks" },
      });
      const star = screen.getByRole("radio", { name: "Star" });
      const path = icon(star)!.getAttribute("d");
      expect(star).toHaveClass("mica-segment");
      expect(star.querySelector(".mica-toggle-group-check")).toBeNull();
      unmount();
      return path;
    };
    expect(draw("star")).not.toBe(draw("flag"));
  });
});
