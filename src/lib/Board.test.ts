import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BoardHarness from "./fixtures/BoardHarness.svelte";

const cardEl = (name: string) =>
  screen.getByText(name).closest<HTMLElement>("[data-card]")!;

// The drag test hit-tests columns by their boxes. Give it jsdom's own empty
// boxes instead of the small default box test-setup.ts gives floating layers.
beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(
    () => new DOMRect(),
  );
});
afterEach(() => vi.restoreAllMocks());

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
    const user = userEvent.setup();
    cardEl("Alpha").focus();
    await user.keyboard("{Enter}");
    expect(onopen).toHaveBeenLastCalledWith({ id: "a", title: "Alpha" });
    await user.click(cardEl("Charlie"));
    expect(onopen).toHaveBeenLastCalledWith({ id: "c", title: "Charlie" });
    expect(onopen).toHaveBeenCalledTimes(2);
  });

  it("opens a card with a tap on touch, without starting a drag", async () => {
    const onopen = vi.fn();
    const onmove = vi.fn();
    render(BoardHarness, { props: { onopen, onmove } });
    const card = cardEl("Charlie");
    await fireEvent.pointerDown(card, { button: 0, pointerType: "touch" });
    await fireEvent.pointerMove(window, { clientX: 80, clientY: 80 });
    await fireEvent.pointerUp(window);
    await fireEvent.click(card);
    expect(onopen).toHaveBeenCalledWith({ id: "c", title: "Charlie" });
    expect(onmove).not.toHaveBeenCalled();
  });

  it("drags a card by its DragHandle, with touch too, and doesn't open it", async () => {
    const onopen = vi.fn();
    const onmove = vi.fn();
    render(BoardHarness, { props: { onopen, onmove } });
    const handle = screen.getByRole("button", { name: "Drag Alpha" });
    expect(handle).toHaveAttribute("data-drag-handle");
    await fireEvent.pointerDown(handle, {
      button: 0,
      pointerType: "touch",
      clientX: 20,
      clientY: 20,
    });
    await fireEvent.pointerMove(window, { clientX: 0, clientY: 0 });
    await fireEvent.pointerUp(window);
    await fireEvent.click(handle);
    expect(onmove).toHaveBeenCalledWith({ id: "a", title: "Alpha" }, "high", 1);
    expect(onopen).not.toHaveBeenCalled();
  });

  it("leaves clicks and keys in controls inside a card to those controls", async () => {
    const onopen = vi.fn();
    const onmove = vi.fn();
    render(BoardHarness, { props: { onopen, onmove } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("checkbox", { name: "Done Alpha" }));
    expect(screen.getByRole("checkbox", { name: "Done Alpha" })).toBeChecked();
    const note = screen.getByRole("textbox", { name: "Note on Alpha" });
    await user.click(note);
    await user.keyboard("hi{Enter}{ArrowLeft}{Shift>}{ArrowDown}{/Shift} ");
    expect(note).toHaveValue("h i");
    expect(note).toHaveFocus();
    expect(onopen).not.toHaveBeenCalled();
    expect(onmove).not.toHaveBeenCalled();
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
