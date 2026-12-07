import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import MenuButtonHarness from "./fixtures/MenuButtonHarness.svelte";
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

  it("draws shortcuts as key caps, from keys or the older shortcut string", async () => {
    render(MenuHarness, {
      props: {
        items: [
          { label: "Archive", keys: ["⌘", "⇧", "A"], onselect: () => {} },
          { label: "Copy link", shortcut: "⌘L", onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Actions" }));
    const archive = screen.getByRole("menuitem", { name: "Archive" });
    expect(archive).toHaveAttribute("aria-keyshortcuts", "Meta+Shift+A");
    expect(archive.querySelectorAll(".cap")).toHaveLength(3);
    const copy = screen.getByRole("menuitem", { name: "Copy link" });
    expect(
      [...copy.querySelectorAll(".cap")].map((c) => c.textContent),
    ).toEqual(["⌘", "L"]);
  });

  it("has checkable and radio items that report their state", async () => {
    const toggle = vi.fn();
    render(MenuHarness, {
      props: {
        items: [
          { label: "Show done", checked: true, onselect: toggle },
          {
            label: "Show canceled",
            checked: false,
            keepOpen: true,
            onselect: toggle,
          },
          { separator: true },
          {
            label: "By due date",
            checked: true,
            radio: true,
            onselect: () => {},
          },
          { label: "Plain", onselect: () => {} },
        ],
      },
    });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(
      screen.getByRole("menuitemcheckbox", { name: "Show done" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("menuitemradio", { name: "By due date" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("menuitem", { name: "Plain" }).querySelector(".check"),
    ).toBeTruthy();
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Show canceled" }),
    );
    expect(toggle).toHaveBeenCalledOnce();
    expect(screen.getByRole("menu")).toBeTruthy();
    await user.click(
      screen.getByRole("menuitemcheckbox", { name: "Show done" }),
    );
    expect(toggle).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("Menu with mica's Button as the trigger", () => {
  it("opens from the Button, runs items and hands focus back to it", async () => {
    const onselect = vi.fn();
    render(MenuButtonHarness, { props: { onselect } });
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    const user = userEvent.setup();
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Issue actions" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    trigger.focus();
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onselect).toHaveBeenCalledOnce();
  });
});
