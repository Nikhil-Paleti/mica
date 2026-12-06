import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MenuHarness from "./fixtures/MenuHarness.svelte";

function setup() {
  const calls = {
    open: vi.fn(),
    copy: vi.fn(),
    archive: vi.fn(),
    remove: vi.fn(),
  };
  const items = [
    { label: "Open", shortcut: "↵", onselect: calls.open },
    { label: "Copy link", shortcut: "⌘L", onselect: calls.copy },
    { label: "Archive", disabled: true, onselect: calls.archive },
    { separator: true as const },
    { label: "Delete", danger: true, onselect: calls.remove },
  ];
  const user = userEvent.setup();
  render(MenuHarness, { props: { items } });
  const trigger = screen.getByRole("button", { name: "Actions" });
  return { user, calls, trigger };
}

describe("Menu", () => {
  it("opens from its trigger with the first item active", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await user.click(trigger);
    const menu = screen.getByRole("menu", { name: "Issue actions" });
    expect(menu).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
    expect(screen.getByRole("separator")).toBeInTheDocument();
    const active = document.getElementById(
      menu.getAttribute("aria-activedescendant")!,
    );
    expect(active).toHaveTextContent("Open");
  });

  it("runs an item with arrows and Enter, then returns focus", async () => {
    const { user, trigger, calls } = setup();
    await user.click(trigger);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(calls.copy).toHaveBeenCalledOnce();
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
  });

  it("skips disabled items and separators", async () => {
    const { user, trigger, calls } = setup();
    await user.click(trigger);
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(calls.archive).not.toHaveBeenCalled();
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("opens at the last item with ArrowUp", async () => {
    const { user, trigger, calls } = setup();
    trigger.focus();
    await user.keyboard("{ArrowUp}{Enter}");
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("jumps by typing", async () => {
    const { user, trigger, calls } = setup();
    await user.click(trigger);
    await user.keyboard("c{Enter}");
    expect(calls.copy).toHaveBeenCalledOnce();
  });

  it("runs an item on click and ignores disabled ones", async () => {
    const { user, trigger, calls } = setup();
    await user.click(trigger);
    await user.click(screen.getByText("Archive"));
    expect(calls.archive).not.toHaveBeenCalled();
    await user.click(screen.getByText("Delete"));
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("closes on Escape and on a click outside", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(document.body);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});
