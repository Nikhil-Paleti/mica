import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BoardHarness from "./fixtures/BoardHarness.svelte";

const cardEl = (name: string) => screen.getByRole("button", { name });

describe("Board", () => {
  it("draws columns with titles, counts and empty states", () => {
    render(BoardHarness);
    const high = screen.getByRole("region", { name: "High" });
    expect(high).toHaveTextContent("2");
    expect(screen.getByRole("region", { name: "Medium" })).toHaveTextContent(
      "No tasks",
    );
    expect(cardEl("Bravo")).toHaveClass("selected");
  });

  it("opens a card with Enter and with a press that doesn't drag", async () => {
    const onopen = vi.fn();
    render(BoardHarness, { props: { onopen } });
    cardEl("Alpha").focus();
    await userEvent.setup().keyboard("{Enter}");
    expect(onopen).toHaveBeenLastCalledWith({ id: "a", title: "Alpha" });
    await fireEvent.pointerDown(cardEl("Charlie"), {
      button: 0,
      pointerType: "mouse",
      clientX: 10,
      clientY: 10,
    });
    await fireEvent.pointerUp(window);
    expect(onopen).toHaveBeenLastCalledWith({ id: "c", title: "Charlie" });
  });

  it("moves a card with Shift and the arrows", async () => {
    const onmove = vi.fn();
    render(BoardHarness, { props: { onmove } });
    const user = userEvent.setup();
    cardEl("Alpha").focus();
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(onmove).toHaveBeenLastCalledWith(
      { id: "a", title: "Alpha" },
      "high",
      1,
    );
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onmove).toHaveBeenLastCalledWith(
      { id: "a", title: "Alpha" },
      "medium",
      0,
    );
    expect(screen.getByText(/Moved to Medium, position 1/)).toBeTruthy();
  });

  it("moves focus with plain arrows, skipping empty columns", async () => {
    render(BoardHarness);
    const user = userEvent.setup();
    cardEl("Bravo").focus();
    await user.keyboard("{ArrowRight}");
    await new Promise((r) => requestAnimationFrame(r));
    expect(cardEl("Charlie")).toHaveFocus();
  });
});
