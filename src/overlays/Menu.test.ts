import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ContextMenuHarness from "./fixtures/ContextMenuHarness.svelte";
import MenuButtonHarness from "./fixtures/MenuButtonHarness.svelte";
import MenuHarness from "./fixtures/MenuHarness.svelte";
import MenuIconHarness from "./fixtures/MenuIconHarness.svelte";

function setup() {
  const calls = {
    open: vi.fn(),
    copy: vi.fn(),
    archive: vi.fn(),
    remove: vi.fn(),
  };
  const items = [
    { label: "Open", keys: "↵", onselect: calls.open },
    { label: "Copy link", keys: ["⌘", "L"], onselect: calls.copy },
    { label: "Archive", disabled: true, onselect: calls.archive },
    { separator: true as const },
    { label: "Delete", danger: true, onselect: calls.remove },
  ];
  // A modal menu makes the page behind it inert (pointer-events: none).
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(MenuHarness, { props: { items } });
  const trigger = screen.getByRole("button", { name: "Actions" });
  return { user, calls, trigger };
}

describe("Menu", () => {
  it("opens from its trigger, focused, with items and a separator", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    await user.click(trigger);
    const menu = await screen.findByRole("menu", { name: "Issue actions" });
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("menuitem")).toHaveLength(4);
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("opens from the keyboard on the first item, runs one with arrows and Enter, then returns focus", async () => {
    const { user, trigger, calls } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    const first = await screen.findByRole("menuitem", { name: /Open/ });
    await waitFor(() => expect(first).toHaveFocus());
    await user.keyboard("{ArrowDown}{Enter}");
    expect(calls.copy).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();
  });

  it("skips disabled items and separators", async () => {
    const { user, trigger, calls } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(calls.archive).not.toHaveBeenCalled();
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("opens at the last item with ArrowUp", async () => {
    const { user, trigger, calls } = setup();
    trigger.focus();
    await user.keyboard("{ArrowUp}");
    const last = await screen.findByRole("menuitem", { name: "Delete" });
    await waitFor(() => expect(last).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(calls.remove).toHaveBeenCalledOnce();
  });

  it("jumps by typing", async () => {
    const { user, trigger, calls } = setup();
    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );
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
    await screen.findByRole("menu");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await screen.findByRole("menu");
    // Bits UI checks where the pointer is, so press well away from the menu.
    await user.pointer({
      keys: "[MouseLeft]",
      target: document.body,
      coords: { clientX: 600, clientY: 500 },
    });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("draws shortcuts as key caps, from a list or one string", async () => {
    render(MenuHarness, {
      props: {
        items: [
          { label: "Archive", keys: ["⌘", "⇧", "A"], onselect: () => {} },
          { label: "Copy link", keys: "L", onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Actions" }));
    const archive = await screen.findByRole("menuitem", { name: /Archive/ });
    expect(archive).toHaveAttribute("aria-keyshortcuts", "Meta+Shift+A");
    expect(archive.querySelectorAll(".mica-kbd-cap")).toHaveLength(3);
    const copy = screen.getByRole("menuitem", { name: /Copy link/ });
    expect(
      [...copy.querySelectorAll(".mica-kbd-cap")].map((c) => c.textContent),
    ).toEqual(["L"]);
  });

  it("writes a hint at the end of the row, before its shortcut", async () => {
    render(MenuHarness, {
      props: {
        items: [
          {
            label: "Research",
            hint: "−2h",
            keys: ["P"],
            onselect: () => {},
          },
          { label: "Documentation", onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Actions" }));
    const item = await screen.findByRole("menuitem", {
      name: /Research\s*−2h/,
    });
    const hint = item.querySelector(".mica-menu-hint")!;
    expect(hint).toHaveTextContent("−2h");
    expect(hint.nextElementSibling).toHaveClass("mica-menu-shortcut");
    expect(
      screen
        .getByRole("menuitem", { name: "Documentation" })
        .querySelector(".mica-menu-hint"),
    ).toBeNull();
  });

  it("draws a tile before the label: an icon, given text or the first letter", async () => {
    render(MenuHarness, {
      props: {
        items: [
          { label: "home", chip: { color: "green" }, onselect: () => {} },
          { label: "Shared", chip: { icon: "user" }, onselect: () => {} },
          { label: "Reading", chip: { text: "R2" }, onselect: () => {} },
          { label: "Plain", onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Actions" }));
    const home = await screen.findByRole("menuitem", { name: /home/ });
    const tile = home.querySelector(".mica-icon-chip")!;
    expect(tile).toHaveClass("xs");
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile).toHaveTextContent("H");
    expect(tile.nextElementSibling).toHaveClass("mica-menu-label");
    const shared = screen.getByRole("menuitem", { name: "Shared" });
    expect(
      shared.querySelector(".mica-icon-chip [data-icon='user']"),
    ).not.toBeNull();
    expect(
      screen
        .getByRole("menuitem", { name: /Reading/ })
        .querySelector(".mica-icon-chip"),
    ).toHaveTextContent("R2");
    expect(
      screen
        .getByRole("menuitem", { name: "Plain" })
        .querySelector(".mica-icon-chip"),
    ).toBeNull();
  });

  it("draws an icon before the label, and keeps its space on the other rows", async () => {
    render(MenuHarness, {
      props: {
        items: [
          { label: "Rename", icon: "edit", onselect: () => {} },
          { label: "Show done", checked: true, onselect: () => {} },
          { label: "Home", chip: { text: "H" }, onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Actions" }));
    const parts = (row: HTMLElement) =>
      [...row.children].map((part) => part.classList[0]);
    // The icon adds nothing to the name.
    const rename = await screen.findByRole("menuitem", { name: "Rename" });
    expect(parts(rename)).toEqual([
      "mica-menu-check",
      "mica-menu-icon",
      "mica-menu-label",
    ]);
    const icon = rename.querySelector(".mica-menu-icon")!;
    expect(icon).toHaveAttribute("aria-hidden", "true");
    expect(icon.querySelector("[data-icon='edit']")).not.toBeNull();
    const done = screen.getByRole("menuitemcheckbox", { name: "Show done" });
    expect(parts(done)).toEqual(parts(rename));
    expect(done.querySelector(".mica-menu-icon")).toBeEmptyDOMElement();
    expect(parts(screen.getByRole("menuitem", { name: /Home/ }))).toEqual([
      "mica-menu-check",
      "mica-icon-chip",
      "mica-menu-label",
    ]);
  });

  it("draws an icon from a snippet, given the item with the app's own fields", async () => {
    render(MenuIconHarness);
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Move to" }));
    const done = await screen.findByRole("menuitem", { name: "Done" });
    expect(
      done.querySelector(".mica-menu-icon > .mica-status-icon"),
    ).toHaveClass("done");
    // One it draws nothing for keeps the space.
    expect(
      screen
        .getByRole("menuitem", { name: "None" })
        .querySelector(".mica-menu-icon"),
    ).toHaveProperty("childElementCount", 0);
  });

  it("keeps no space for icons when no item has one", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await screen.findByRole("menu");
    expect(document.querySelector(".mica-menu-icon")).toBeNull();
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
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("button", { name: "Actions" }));
    expect(
      await screen.findByRole("menuitemcheckbox", { name: "Show done" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen.getByRole("menuitemradio", { name: "By due date" }),
    ).toHaveAttribute("aria-checked", "true");
    expect(
      screen
        .getByRole("menuitem", { name: "Plain" })
        .querySelector(".mica-menu-check"),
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
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
});

describe("Menu with mica's Button as the trigger", () => {
  it("opens from the Button, runs items and hands focus back to it", async () => {
    const onselect = vi.fn();
    render(MenuButtonHarness, { props: { onselect } });
    const trigger = screen.getByRole("button", { name: "Actions" });
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      await screen.findByRole("menu", { name: "Issue actions" }),
    ).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(document.activeElement).toBe(trigger);
    await user.keyboard("{ArrowDown}");
    const item = await screen.findByRole("menuitem", { name: "Archive" });
    await waitFor(() => expect(item).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(onselect).toHaveBeenCalledOnce();
  });
});

describe("Menu headings", () => {
  it("names a group of items by its heading, up to the next separator", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const move = vi.fn();
    render(MenuHarness, {
      props: {
        items: [
          { heading: "Move to" },
          { label: "Today", onselect: move },
          { label: "Someday", onselect: move },
          { separator: true as const },
          { label: "Delete", onselect: vi.fn() },
        ],
      },
    });
    await user.click(screen.getByRole("button", { name: "Actions" }));
    const group = await screen.findByRole("group", { name: "Move to" });
    expect(group.querySelectorAll("[role='menuitem']")).toHaveLength(2);
    expect(screen.getAllByRole("menuitem")).toHaveLength(3);
    await user.click(screen.getByRole("menuitem", { name: "Someday" }));
    expect(move).toHaveBeenCalledOnce();
  });
});

describe("Menu key sequences", () => {
  it("draws a sequence as caps with 'then' between and describes it", async () => {
    render(MenuHarness, {
      props: {
        items: [
          { label: "New project", keys: [["N"], ["P"]], onselect: () => {} },
        ],
      },
    });
    await userEvent
      .setup({ pointerEventsCheck: 0 })
      .click(screen.getByRole("button", { name: "Actions" }));
    const item = await screen.findByRole("menuitem", { name: "New project" });
    expect(
      [...item.querySelectorAll(".mica-kbd-cap")].map((c) => c.textContent),
    ).toEqual(["N", "P"]);
    expect(item.querySelector(".mica-kbd-then")?.textContent).toBe("then");
    expect(item).not.toHaveAttribute("aria-keyshortcuts");
    expect(item).toHaveAttribute("aria-description", "Shortcut: N then P");
  });
});

describe("Menu opened from the context", () => {
  const items = () => [
    { label: "Rename", onselect: vi.fn() },
    { label: "Delete", danger: true, onselect: vi.fn() },
  ];

  it("opens on a right-click of any element and runs an item", async () => {
    const list = items();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const { container } = render(ContextMenuHarness, {
      props: { items: list },
    });
    const row = container.querySelector("[data-row]") as HTMLElement;
    expect(row).not.toHaveAttribute("tabindex");
    expect(row).not.toHaveAttribute("aria-haspopup");
    await fireEvent.contextMenu(row, { clientX: 40, clientY: 20 });
    expect(
      await screen.findByRole("menu", { name: "Row actions" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: "Rename" }));
    expect(list[0]!.onselect).toHaveBeenCalledOnce();
  });

  it("opens on a held touch, not a short one", async () => {
    vi.useFakeTimers();
    try {
      const { container } = render(ContextMenuHarness, {
        props: { items: items() },
      });
      const row = container.querySelector("[data-row]") as HTMLElement;
      await fireEvent.pointerDown(row, { pointerType: "touch" });
      await fireEvent.pointerUp(row, { pointerType: "touch" });
      vi.advanceTimersByTime(800);
      expect(screen.queryByRole("menu")).toBeNull();
      await fireEvent.pointerDown(row, { pointerType: "touch" });
      vi.advanceTimersByTime(750);
      await vi.runOnlyPendingTimersAsync();
      expect(screen.getByRole("menu", { name: "Row actions" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});
