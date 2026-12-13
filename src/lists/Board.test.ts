import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import BoardHarness from "./fixtures/BoardHarness.svelte";

const cardEl = (name: string) =>
  screen.getByText(name).closest<HTMLElement>("[data-card]")!;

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

  // Dragging needs real layout (Sortable hit-tests with elementFromPoint),
  // so drops are checked in a browser; see the Board PR.
  it("gives cards a DragHandle that doesn't open the card", async () => {
    const onopen = vi.fn();
    render(BoardHarness, { props: { onopen } });
    const handle = screen.getByRole("button", { name: "Drag Alpha" });
    expect(handle).toHaveAttribute("data-drag-handle");
    await fireEvent.click(handle);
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

describe("Board keyboard dragging with a DragHandle", () => {
  const order = (column: string) =>
    [
      ...screen
        .getByRole("heading", { name: column })
        .closest("section")!
        .querySelectorAll("[data-card]"),
    ].map((card) => card.getAttribute("data-card"));
  const frame = () => new Promise((r) => requestAnimationFrame(r));

  it("picks up with Space, moves with the arrows and drops with Space", async () => {
    const onmove = vi.fn();
    render(BoardHarness, { props: { onmove, live: true } });
    const user = userEvent.setup();
    const handle = screen.getByRole("button", { name: "Drag Alpha" });
    expect(handle).toHaveAttribute("aria-pressed", "false");
    expect(handle).toHaveAccessibleDescription(/Space picks up/);
    handle.focus();
    await user.keyboard(" ");
    expect(handle).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Picked up in High, position 1")).toBeTruthy();
    await user.keyboard("{ArrowDown}");
    expect(onmove).toHaveBeenLastCalledWith(
      { id: "a", title: "Alpha" },
      "high",
      1,
    );
    expect(order("High")).toEqual(["b", "a"]);
    // The moved card's handle gets focus back a frame later.
    await frame();
    expect(screen.getByRole("button", { name: "Drag Alpha" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    await frame();
    expect(order("Medium")).toEqual(["a"]);
    const moved = screen.getByRole("button", { name: "Drag Alpha" });
    expect(moved).toHaveFocus();
    expect(moved).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(moved).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText("Dropped in Medium, position 1")).toBeTruthy();
  });

  it("puts the card back on Escape", async () => {
    const onmove = vi.fn();
    render(BoardHarness, { props: { onmove, live: true } });
    const user = userEvent.setup();
    screen.getByRole("button", { name: "Drag Alpha" }).focus();
    await user.keyboard(" {ArrowRight}");
    await frame();
    expect(order("Medium")).toEqual(["a"]);
    await user.keyboard("{Escape}");
    expect(onmove).toHaveBeenLastCalledWith(
      { id: "a", title: "Alpha" },
      "high",
      0,
    );
    expect(order("High")).toEqual(["a", "b"]);
    expect(screen.getByText("Put back in High, position 1")).toBeTruthy();
  });
});

describe("DragHandle on its own", () => {
  it("calls ongrab, onstep, onrelease and onrevert from the keyboard", async () => {
    const { default: DragHandle } = await import("./DragHandle.svelte");
    const ongrab = vi.fn();
    const onstep = vi.fn();
    const onrelease = vi.fn();
    const onrevert = vi.fn();
    render(DragHandle, { props: { ongrab, onstep, onrelease, onrevert } });
    const user = userEvent.setup();
    const handle = screen.getByRole("button", { name: "Drag to reorder" });
    handle.focus();
    await user.keyboard("{ArrowUp}");
    expect(onstep).not.toHaveBeenCalled();
    await user.keyboard(" ");
    expect(ongrab).toHaveBeenCalledOnce();
    expect(handle).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowUp}{ArrowLeft}");
    expect(onstep.mock.calls).toEqual([["up"], ["left"]]);
    await user.keyboard("{Enter}");
    expect(onrelease).toHaveBeenCalledOnce();
    await user.keyboard(" {Escape}");
    expect(onrevert).toHaveBeenCalledOnce();
    expect(handle).toHaveAttribute("aria-pressed", "false");
  });

  it("has no keyboard dragging or aria-pressed without handlers or a Board", async () => {
    const { default: DragHandle } = await import("./DragHandle.svelte");
    render(DragHandle);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
  });
});
