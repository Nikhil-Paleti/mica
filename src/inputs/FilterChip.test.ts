import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FilterChipHarness from "./fixtures/FilterChipHarness.svelte";

function setup(props: Record<string, unknown> = {}) {
  // A modal menu makes the page behind it inert (pointer-events: none).
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const onchange = vi.fn();
  render(FilterChipHarness, { props: { onchange, ...props } });
  return { user, onchange };
}
const chip = () => screen.getByRole("button", { name: /^Status/ });
const clear = () => screen.queryByRole("button", { name: "Clear Status" });
const value = () => screen.getByTestId("value").textContent;

describe("FilterChip", () => {
  it("shows its label and no clear button while off", () => {
    setup();
    expect(chip()).toHaveTextContent(/^Status$/);
    expect(chip()).toHaveAttribute("aria-haspopup", "menu");
    expect(clear()).toBeNull();
    expect(document.querySelector(".mica-filter-chip")).not.toHaveClass("on");
  });

  it("picks one value, closes and says it on the chip", async () => {
    const { user, onchange } = setup();
    await user.click(chip());
    await screen.findByRole("menu", { name: "Status" });
    await user.click(screen.getByRole("menuitemradio", { name: /Todo/ }));
    expect(onchange).toHaveBeenCalledExactlyOnceWith("todo");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(chip()).toHaveTextContent(/^Todo$/);
    expect(chip()).toHaveAccessibleName("Status: Todo");
    expect(document.querySelector(".mica-filter-chip")).toHaveClass("on");
  });

  it("picks several with the menu open, in the options' order", async () => {
    const { user } = setup({ value: [] });
    await user.click(chip());
    await screen.findByRole("menu");
    const item = (name: string) =>
      screen.getByRole("menuitemcheckbox", { name: new RegExp(name) });
    await user.click(item("Done"));
    await user.click(item("Todo"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(value()).toBe('["done","todo"]');
    const text = document.querySelector(".mica-filter-chip-text")!;
    expect(text).toHaveTextContent(/^Todo, Done$/);
    await user.click(item("In progress"));
    expect(text).toHaveTextContent(/^Status: 3$/);
    await user.click(item("Done"));
    expect(value()).toBe('["todo","doing"]');
    expect(item("Archived")).toHaveAttribute("aria-disabled", "true");
  });

  it("clears without opening the menu, and focus stays on the chip", async () => {
    const { user, onchange } = setup({ value: ["todo", "done"] });
    await user.click(clear()!);
    expect(onchange).toHaveBeenCalledExactlyOnceWith([]);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(clear()).toBeNull();
    expect(chip()).toHaveFocus();
  });

  it("clears one value to undefined", async () => {
    const { user, onchange } = setup({ value: "todo" });
    await user.click(clear()!);
    expect(onchange).toHaveBeenCalledExactlyOnceWith(undefined);
  });

  it("works by keyboard: open, pick, Escape back to the chip, then clear", async () => {
    const { user } = setup({ value: [] });
    await user.tab();
    expect(chip()).toHaveFocus();
    await user.keyboard("{Enter}");
    const first = await screen.findByRole("menuitemcheckbox", { name: /Todo/ });
    await waitFor(() => expect(first).toHaveFocus());
    await user.keyboard(" ");
    expect(value()).toBe('["todo"]');
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(chip()).toHaveFocus();
    await user.tab();
    expect(clear()).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(value()).toBe("[]");
    expect(chip()).toHaveFocus();
  });

  it("draws an option's icon, and keeps its space on the others", async () => {
    const { user } = setup({ icons: true });
    await user.click(chip());
    const todo = await screen.findByRole("menuitemradio", { name: "Todo 8" });
    expect(
      todo.querySelector(".mica-menu-icon > [data-icon='flag']"),
    ).not.toBeNull();
    expect(document.querySelectorAll(".mica-menu-icon")).toHaveLength(4);
  });

  it("draws icons from a snippet, given the option", async () => {
    const { user } = setup({ drawn: true });
    await user.click(chip());
    // Named by its label alone, not by what the snippet draws.
    const done = await screen.findByRole("menuitemradio", { name: "Done" });
    expect(
      done.querySelector(".mica-menu-icon > .mica-priority-icon"),
    ).toHaveAttribute("aria-label", "done");
  });

  describe("on a phone", () => {
    const width = window.innerWidth;
    beforeEach(() => (window.innerWidth = 390));
    afterEach(() => (window.innerWidth = width));
    const row = (name: string) =>
      screen.getByRole("button", { name: new RegExp(`^${name}`) });

    it("picks several in a sheet that stays open", async () => {
      const { user } = setup({ value: [] });
      expect(chip()).toHaveAttribute("aria-haspopup", "dialog");
      await user.click(chip());
      const sheet = await screen.findByRole("dialog", { name: "Status" });
      expect(sheet).toHaveClass("bottom");
      await user.click(row("Todo"));
      await user.click(row("Done"));
      expect(row("Todo")).toHaveAttribute("aria-pressed", "true");
      expect(row("Archived")).toBeDisabled();
      expect(value()).toBe('["todo","done"]');
      await user.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(chip()).toHaveFocus());
      await user.click(clear()!);
      expect(value()).toBe("[]");
    });

    it("draws the same icons in the sheet, on picked and other rows", async () => {
      const { user } = setup({ drawn: true, value: ["todo"] });
      await user.click(chip());
      await screen.findByRole("dialog");
      expect(
        document.querySelectorAll(".mica-menu-icon > .mica-priority-icon"),
      ).toHaveLength(4);
      expect(screen.getByRole("button", { name: "Done" })).toBeVisible();
    });

    it("closes on picking one value", async () => {
      const { user, onchange } = setup();
      await user.click(chip());
      await screen.findByRole("dialog");
      await user.click(row("Done"));
      expect(onchange).toHaveBeenCalledExactlyOnceWith("done");
      await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    });
  });

  it("can't be opened or cleared while disabled", async () => {
    const { user } = setup({ value: "todo", disabled: true });
    expect(chip()).toBeDisabled();
    expect(clear()).toBeDisabled();
    await user.click(chip());
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("takes its words in another language", () => {
    setup({
      value: ["todo", "done"],
      labels: {
        picked: (names: string[], label: string) =>
          `${label} (${names.length})`,
        clear: (label: string) => `Effacer ${label}`,
      },
    });
    expect(chip()).toHaveTextContent("Status (2)");
    expect(
      screen.getByRole("button", { name: "Effacer Status" }),
    ).toBeInTheDocument();
  });
});
