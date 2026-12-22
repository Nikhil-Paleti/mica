import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ButtonHarness from "./fixtures/ButtonHarness.svelte";
import ShortcutHarness from "./fixtures/ShortcutHarness.svelte";

describe("Button", () => {
  it("is a type=button that calls onclick, named by its text only", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("type", "button");
    expect(save).toHaveClass("secondary", "md");
    await userEvent.setup().click(save);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("shows its shortcut in a tooltip on focus, never on the button", async () => {
    render(ButtonHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save.querySelector(".mica-kbd")).toBeNull();
    await user.tab();
    expect(save).toHaveFocus();
    const tip = await screen.findByRole("tooltip");
    expect(
      [...tip.querySelectorAll(".mica-kbd-cap")].map((c) => c.textContent),
    ).toEqual(["⌘", "↵"]);
    expect(save).toHaveAttribute("aria-describedby", tip.id);
    expect(save).toHaveAccessibleName("Save");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("shows its shortcut on hover, after its name when it has only an icon", async () => {
    render(ShortcutHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.hover(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Search /");
  });

  it("shows one tooltip, the app's, when it sits in a Tooltip", async () => {
    render(ShortcutHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.hover(screen.getByRole("button", { name: "Archive" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Archive this issue",
    );
    expect(screen.getAllByRole("tooltip")).toHaveLength(1);
  });

  it("still opens a menu when its trigger has a shortcut", async () => {
    render(ShortcutHarness);
    const more = screen.getByRole("button", { name: "More" });
    await userEvent.setup({ pointerEventsCheck: 0 }).click(more);
    expect(await screen.findByRole("menu")).toBeVisible();
    expect(more).toHaveAttribute("aria-expanded", "true");
    expect(more).toHaveAttribute("data-state", "open");
  });

  it("takes a variant and size", () => {
    render(ButtonHarness, { props: { variant: "primary", size: "lg" } });
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass(
      "primary",
      "lg",
    );
  });

  it("does nothing when disabled", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick, disabled: true } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toBeDisabled();
    await userEvent.setup().click(save);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("is busy and blocks presses while loading", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick, loading: true } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("aria-busy", "true");
    expect(save).toBeDisabled();
    await userEvent.setup().click(save);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("names icon-only buttons with label", () => {
    render(ButtonHarness);
    expect(screen.getByRole("button", { name: "Settings" })).toHaveClass(
      "icon-only",
      "ghost",
    );
  });

  it("renders a link when given href", () => {
    render(ButtonHarness, { props: { href: "/docs", variant: "primary" } });
    const link = screen.getByRole("link", { name: "Open docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveClass("mica-button", "primary");
  });
});
