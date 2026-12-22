import { readFileSync } from "node:fs";
import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ToggleGroupHarness from "./fixtures/ToggleGroupHarness.svelte";

describe("ToggleGroup", () => {
  it("never wraps, and drops its check where more than five share a phone", () => {
    const source = readFileSync("src/inputs/ToggleGroup.svelte", "utf8");
    expect(source).not.toContain("flex-wrap");
    expect(source).toMatch(
      /@media \(max-width: 639\.98px\) \{\s*\.mica-toggle-group:has\(> :global\(:nth-child\(6\)\)\)/,
    );
  });

  it("one at a time: a named group of icon buttons named by their labels", async () => {
    render(ToggleGroupHarness);
    const group = screen.getByRole("group", { name: "View" });
    const list = within(group).getByRole("radio", { name: "List" });
    const board = within(group).getByRole("radio", { name: "Board" });
    expect(list).toHaveAttribute("aria-checked", "true");
    const user = userEvent.setup();
    await user.click(board);
    expect(screen.getByText(/view board/)).toBeTruthy();
    expect(list).toHaveAttribute("aria-checked", "false");
    await user.keyboard("{ArrowRight}");
    expect(list).toHaveFocus();
    await user.keyboard(" ");
    expect(screen.getByText(/view list/)).toBeTruthy();
  });

  it("several at once with an array value", async () => {
    render(ToggleGroupHarness);
    const group = screen.getByRole("group", { name: "Repeat on" });
    const mon = within(group).getByRole("button", { name: "Mon" });
    const tue = within(group).getByRole("button", { name: "Tue" });
    const user = userEvent.setup();
    await user.click(mon);
    await user.click(tue);
    expect(screen.getByText(/on mon,tue/)).toBeTruthy();
    expect(mon).toHaveAttribute("aria-pressed", "true");
    await user.click(mon);
    expect(screen.getByText(/on tue/)).toBeTruthy();
  });
});
