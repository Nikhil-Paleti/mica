import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import ListRow from "./ListRow.svelte";
import TreeRow from "./TreeRow.svelte";
import TreeHarness from "./fixtures/TreeHarness.svelte";

const text = (words: string) =>
  createRawSnippet(() => ({ render: () => `<span>${words}</span>` }));

// ListRow, TreeRow and ColumnRow draw on one row core: the same root
// classes, state classes and covering link or button.
describe("row core", () => {
  it("keeps ListRow's root classes and marks its state on the row", () => {
    render(ListRow, {
      props: {
        children: text("Fix menus"),
        onclick: () => {},
        selected: true,
        current: true,
        muted: true,
        size: "sm",
        class: "mine",
      },
    });
    const open = screen.getByRole("button", { name: "Fix menus" });
    const row = open.closest("li")!;
    for (const name of [
      "mica-list-row",
      "sm",
      "mine",
      "selected",
      "current",
      "muted",
      "interactive",
    ]) {
      expect(row).toHaveClass(name);
    }
    expect(open).toHaveAttribute("aria-current", "true");
    expect(open).toHaveClass("mica-row-open-text", "open", "muted");
  });

  it("marks tree rows on the row itself, with no reach-in", () => {
    const { container } = render(TreeHarness);
    const rows = container.querySelectorAll("li");
    expect(rows[0]).toHaveClass("mica-list-row", "mica-tree-row");
    expect(rows[0]).not.toHaveClass("mica-tree-child");
    expect(rows[1]).toHaveClass("mica-tree-row", "mica-tree-child");
    expect(rows[0]!.querySelector("button.mica-tree-fold")).toBeTruthy();
  });

  it("draws a static row's text without a link or button", () => {
    render(TreeRow, { props: { children: text("Plain") } });
    const label = screen.getByText("Plain").closest(".mica-row-open-text")!;
    expect(label.tagName).toBe("SPAN");
    expect(label.closest("li")).not.toHaveClass("interactive");
  });
});
