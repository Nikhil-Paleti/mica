import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { toastClearance } from "../feedback/toast.svelte";
import TabBar from "./fixtures/TabBarHarness.svelte";

describe("TabBar", () => {
  it("is a nav of buttons with the current tab marked", () => {
    render(TabBar);
    expect(screen.getByRole("navigation", { name: "Tabs" }));
    const today = screen.getByRole("button", { name: "Today" });
    expect(today).toHaveAttribute("aria-current", "page");
    expect(today.querySelector("svg")).toHaveAttribute("data-selected", "true");
  });

  it("switches tabs", async () => {
    const onchange = vi.fn();
    render(TabBar, { props: { onchange } });
    const tasks = screen.getByRole("button", { name: /Tasks/ });
    expect(tasks).toHaveTextContent("3");
    await userEvent.setup().click(tasks);
    expect(onchange).toHaveBeenCalledWith("tasks");
    expect(tasks).toHaveAttribute("aria-current", "page");
  });

  it("is navigation, not a tab list: every tab is in the tab order", () => {
    render(TabBar);
    expect(screen.queryByRole("tablist")).toBeNull();
    for (const tab of screen.getAllByRole("button"))
      expect(tab).not.toHaveAttribute("tabindex", "-1");
  });

  it("keeps the toasts at the bottom above it", () => {
    const box = vi
      .spyOn(HTMLElement.prototype, "getBoundingClientRect")
      .mockReturnValue(new DOMRect(0, innerHeight - 80, innerWidth, 80));
    const { unmount } = render(TabBar);
    expect(toastClearance()).toBe(80);
    unmount();
    expect(toastClearance()).toBe(0);
    box.mockRestore();
  });
});
