import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SwitcherHarness from "./fixtures/SwitcherHarness.svelte";
import Switcher from "./Switcher.svelte";
import type { SwitcherAction } from "./Switcher.svelte";

function setup(
  start?: string,
  extra: { empty?: boolean; actions?: SwitcherAction[] } = {},
) {
  const onchange = vi.fn();
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(SwitcherHarness, { props: { onchange, start, ...extra } });
  const trigger = screen.getByRole("button", { name: /^Switch place/ });
  return { user, onchange, trigger };
}

describe("Switcher", () => {
  it("shows the current item's tile and name, named with what it switches", () => {
    const { trigger } = setup();
    expect(trigger).toHaveAccessibleName("Switch place: Home");
    expect(trigger).toHaveClass("mica-switcher");
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    const tile = trigger.querySelector(".mica-icon-chip")!;
    expect(tile).toHaveClass("xs");
    expect(tile).toHaveTextContent("H");
    expect(trigger.querySelector(".mica-switcher-name")).toHaveTextContent(
      "Home",
    );
  });

  it("lists every item as a radio, with a heading, separator, tile and hint", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    const menu = await screen.findByRole("menu", { name: "Switch place" });
    expect(menu).toHaveTextContent("Places");
    const radios = screen.getAllByRole("menuitemradio");
    expect(
      radios.map((r) => r.querySelector(".mica-menu-label")?.textContent),
    ).toEqual(["Everything", "Home", "Studio", "Old place"]);
    expect(radios[1]).toHaveAttribute("aria-checked", "true");
    expect(radios[0]).toHaveAttribute("aria-checked", "false");
    expect(radios[0]!.querySelector("[data-icon='layers']")).not.toBeNull();
    expect(radios[2]!.querySelector(".mica-menu-hint")).toHaveTextContent(
      "STU",
    );
    expect(radios[3]).toHaveAttribute("data-disabled");
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });

  it("switches on a pick, binds the value and calls onchange once", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await user.click(
      await screen.findByRole("menuitemradio", { name: /Studio/ }),
    );
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(onchange).toHaveBeenCalledExactlyOnceWith("studio");
    expect(screen.getByText("value studio")).toBeInTheDocument();
    expect(trigger).toHaveAccessibleName("Switch place: Studio");
  });

  it("does nothing when the current item is picked again", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await user.click(
      await screen.findByRole("menuitemradio", { name: /Home/ }),
    );
    expect(onchange).not.toHaveBeenCalled();
  });

  it("works from the keyboard and hands focus back", async () => {
    const { user, trigger, onchange } = setup();
    trigger.focus();
    await user.keyboard("{Enter}");
    await screen.findByRole("menu");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(onchange).toHaveBeenCalledOnce();
    expect(trigger).toHaveFocus();
  });

  it("says none yet, with an empty tile, when no item matches the value", () => {
    const { trigger } = setup("gone");
    expect(trigger).toHaveAccessibleName("Switch place: None yet");
    expect(trigger.querySelector(".mica-icon-chip")).toBeNull();
    expect(trigger.querySelector(".mica-switcher-placeholder")).not.toBeNull();
    expect(trigger.querySelector(".mica-switcher-name")).toHaveTextContent(
      "None yet",
    );
  });

  it("puts actions after the items, below a line, and runs them", async () => {
    const add = vi.fn();
    const manage = vi.fn();
    const { user, trigger, onchange } = setup("home", {
      actions: [
        { label: "New place", icon: "plus", onselect: add },
        { label: "Manage places", onselect: manage },
      ],
    });
    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    const actions = screen.getAllByRole("menuitem");
    expect(actions.map((a) => a.textContent?.trim())).toEqual([
      "New place",
      "Manage places",
    ]);
    expect(actions[0]!.querySelector("[data-icon='plus']")).not.toBeNull();
    expect(actions[1]!.querySelector(".mica-icon-chip")).toBeNull();
    expect([...menu.querySelectorAll("[role]")].at(-1)).toBe(actions[1]);
    await user.click(actions[0]!);
    expect(add).toHaveBeenCalledOnce();
    expect(onchange).not.toHaveBeenCalled();
  });

  it("with no items holds only the actions, with no heading or line", async () => {
    const add = vi.fn();
    const { user, trigger } = setup(undefined, {
      empty: true,
      actions: [{ label: "New place", onselect: add }],
    });
    expect(trigger).toHaveAccessibleName("Switch place: None yet");
    await user.click(trigger);
    const menu = await screen.findByRole("menu");
    expect(menu).not.toHaveTextContent("Places");
    expect(screen.queryByRole("separator")).toBeNull();
    expect(screen.queryAllByRole("menuitemradio")).toHaveLength(0);
    await user.click(screen.getByRole("menuitem", { name: "New place" }));
    expect(add).toHaveBeenCalledOnce();
  });

  it("fills its width by default and fits its text as a title", () => {
    const items = [{ value: "a", label: "Alpha" }];
    const { container } = render(Switcher, {
      props: { items, value: "a", label: "Switch" },
    });
    expect(container.querySelector(".mica-switcher")).toHaveClass("block");
    render(Switcher, {
      props: { items, value: "a", label: "Switch title", variant: "title" },
    });
    const title = screen.getByRole("button", { name: "Switch title: Alpha" });
    expect(title).toHaveClass("title");
  });
});
