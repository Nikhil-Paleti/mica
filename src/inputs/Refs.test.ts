import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import RefHarness from "./fixtures/RefHarness.svelte";

describe("element refs", () => {
  it("TextField gives its input through bind:ref", async () => {
    const user = userEvent.setup();
    render(RefHarness);
    await user.click(screen.getByRole("button", { name: "Focus title" }));
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveFocus();
  });

  it("Sheet gives its element through bind:ref while open", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(RefHarness);
    expect(screen.getByTestId("sheet")).toHaveTextContent("none");
    await user.click(screen.getByRole("button", { name: "Open" }));
    await screen.findByRole("dialog", { name: "Details" });
    await waitFor(() =>
      expect(screen.getByTestId("sheet")).toHaveTextContent("mica-sheet"),
    );
  });
});
