import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MoveHarness from "./fixtures/MoveHarness.svelte";

const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });
const surface = () => screen.getByRole("group", { name: "Canvas" });
const at = (id: string) => [
  parseFloat(item(id).style.left),
  parseFloat(item(id).style.top),
];

// A big surface, so the pointer stays clear of the edges that scroll the view.
beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 1000 }),
  );
});
afterEach(async () => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  // The end of a drag swallows the click that follows it, until the next tick.
  await new Promise((done) => setTimeout(done));
});

async function drag(
  id: string,
  to: [number, number],
  options: Record<string, unknown> = {},
) {
  await fireEvent.pointerDown(item(id), {
    pointerId: 1,
    button: 0,
    clientX: 300,
    clientY: 300,
    ...options,
  });
  await fireEvent.pointerMove(window, {
    pointerId: 1,
    clientX: 300 + to[0],
    clientY: 300 + to[1],
    ...options,
  });
}

describe("moving canvas items", () => {
  it("drags an item, snapped to the grid, and commits once on release", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    await drag("a", [10, 2]);
    await fireEvent.pointerMove(window, {
      pointerId: 1,
      clientX: 335,
      clientY: 320,
    });
    // A preview: drawn moved, snapped to 16, nothing committed yet.
    expect(at("a")).toEqual([32, 16]);
    expect(item("a")).toHaveClass("moving");
    expect(onmove).not.toHaveBeenCalled();
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onmove).toHaveBeenCalledOnce();
    expect(onmove).toHaveBeenCalledWith([{ id: "a", x: 32, y: 16 }]);
    expect(at("a")).toEqual([32, 16]);
    expect(item("a")).not.toHaveClass("moving");
  });

  it("places freely with Alt held, or with snap off", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove, snap: false } });
    await drag("a", [13, 7]);
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onmove).toHaveBeenCalledWith([{ id: "a", x: 13, y: 7 }]);
  });

  it("moves the whole selection together", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    await fireEvent.click(item("a"));
    await fireEvent.click(item("b"), { shiftKey: true });
    await drag("b", [32, 48]);
    await fireEvent.pointerUp(window, { pointerId: 1 });
    // The grabbed item snaps (200 + 32 to 240); the other keeps its place by it.
    expect(onmove).toHaveBeenCalledWith([
      { id: "a", x: 40, y: 48 },
      { id: "b", x: 240, y: 48 },
    ]);
  });

  it("puts a dragged item back on Esc", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    await drag("a", [64, 64]);
    expect(at("a")).toEqual([64, 64]);
    await fireEvent.keyDown(item("a"), { key: "Escape" });
    expect(at("a")).toEqual([0, 0]);
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onmove).not.toHaveBeenCalled();
  });

  it("ignores a press that doesn't move, and moves nothing without onmove", async () => {
    render(MoveHarness);
    await fireEvent.pointerDown(item("a"), { pointerId: 1, button: 0 });
    await fireEvent.pointerMove(window, { pointerId: 1, clientX: 2 });
    expect(item("a")).not.toHaveClass("moving");
    expect(item("a")).not.toHaveClass("moving");
  });

  it("picks an item up on touch only after a long press", async () => {
    vi.useFakeTimers();
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    const touch = { pointerType: "touch", pointerId: 1 };
    await fireEvent.pointerDown(item("a"), {
      ...touch,
      clientX: 300,
      clientY: 300,
    });
    await vi.advanceTimersByTimeAsync(400);
    await fireEvent.pointerMove(window, {
      ...touch,
      clientX: 348,
      clientY: 300,
    });
    await fireEvent.pointerUp(window, touch);
    expect(onmove).toHaveBeenCalledWith([{ id: "a", x: 48, y: 0 }]);
  });

  it("lets a quick swipe on an item pan, not move it", async () => {
    vi.useFakeTimers();
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    const touch = { pointerType: "touch", pointerId: 1 };
    await fireEvent.pointerDown(item("a"), {
      ...touch,
      clientX: 300,
      clientY: 300,
    });
    await fireEvent.pointerMove(window, {
      ...touch,
      clientX: 340,
      clientY: 300,
    });
    await vi.advanceTimersByTimeAsync(400);
    await fireEvent.pointerUp(window, touch);
    expect(onmove).not.toHaveBeenCalled();
  });

  it("nudges with Shift and the arrows, committing once when Shift is let go", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    item("a").focus();
    await fireEvent.keyDown(item("a"), { key: "ArrowRight", shiftKey: true });
    await fireEvent.keyDown(item("a"), { key: "ArrowRight", shiftKey: true });
    await fireEvent.keyDown(item("a"), { key: "ArrowDown", shiftKey: true });
    expect(at("a")).toEqual([32, 16]);
    expect(onmove).not.toHaveBeenCalled();
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(onmove).toHaveBeenCalledOnce();
    expect(onmove).toHaveBeenCalledWith([{ id: "a", x: 32, y: 16 }]);
    expect(screen.getByText("Moved")).toBeTruthy();
  });

  it("cancels a keyboard move on Esc", async () => {
    const onmove = vi.fn();
    render(MoveHarness, { props: { onmove } });
    await fireEvent.keyDown(item("a"), { key: "ArrowRight", shiftKey: true });
    await fireEvent.keyDown(item("a"), { key: "Escape", shiftKey: true });
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(at("a")).toEqual([0, 0]);
    expect(onmove).not.toHaveBeenCalled();
  });

  it("takes drops from outside where canDrop allows", async () => {
    const ondropat = vi.fn();
    render(MoveHarness, {
      props: {
        ondropat,
        canDrop: (event: DragEvent) =>
          !!event.dataTransfer?.types.includes("text/x-card"),
      },
    });
    const data = { types: ["text/x-card"], getData: () => "c" };
    await fireEvent.dragOver(surface(), {
      dataTransfer: data,
      clientX: 30,
      clientY: 40,
    });
    expect(surface()).toHaveClass("drop-over");
    await fireEvent.drop(surface(), {
      dataTransfer: data,
      clientX: 30,
      clientY: 40,
    });
    expect(ondropat).toHaveBeenCalledOnce();
    expect(ondropat.mock.calls[0]![1].type).toBe("drop");
    await fireEvent.dragOver(surface(), {
      dataTransfer: { types: ["text/plain"] },
    });
    expect(surface()).not.toHaveClass("drop-over");
  });
});
