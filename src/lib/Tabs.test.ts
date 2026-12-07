import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TabsHarness from "./fixtures/TabsHarness.svelte";

describe("Tabs", () => {
  it("is a named tablist whose first tab starts selected with its panel", () => {
    render(TabsHarness);
    const list = screen.getByRole("tablist", { name: "Project sections" });
    const tabs = within(list).getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent?.trim())).toEqual([
      "Overview",
      "Activity 12",
      "Billing",
      "Files",
    ]);
    expect(tabs[0]).toHaveAttribute("aria-selected", "true");
    const panel = screen.getByRole("tabpanel");
    expect(panel).toHaveTextContent("Panel overview");
    expect(tabs[0]!.getAttribute("aria-controls")).toBe(panel.id);
  });

  it("switches on click and with arrows, skipping a disabled tab and wrapping", async () => {
    render(TabsHarness);
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: /Activity/ }));
    expect(screen.getByText("value activity")).toBeTruthy();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel activity");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Files" })).toHaveFocus();
    expect(screen.getByText("value files")).toBeTruthy();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Overview" })).toHaveFocus();
  });

  it("in manual mode, arrows move focus and Enter switches", async () => {
    render(TabsHarness, { props: { manual: true } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("tab", { name: "Overview" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: /Activity/ })).toHaveFocus();
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel overview");
    await user.keyboard("{Enter}");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Panel activity");
  });
});
