import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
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
});
