import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TooltipHarness from "./fixtures/TooltipHarness.svelte";

describe("Tooltip", () => {
  it("shows on focus, describes its trigger, and hides on Escape", async () => {
    render(TooltipHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.tab();
    const button = screen.getByRole("button", { name: "Archive" });
    expect(button).toHaveFocus();
    const tip = await screen.findByRole("tooltip");
    expect(tip).toHaveTextContent("Archive this issue");
    expect(button.getAttribute("aria-describedby")).toBeTruthy();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("tooltip")).toBeNull());
  });

  it("shows on hover", async () => {
    // Closing on leave needs real geometry, so it is checked in a browser:
    // jsdom gives every element the same box.
    render(TooltipHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.hover(screen.getByRole("button", { name: "Archive" }));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Archive this issue",
    );
  });
});
