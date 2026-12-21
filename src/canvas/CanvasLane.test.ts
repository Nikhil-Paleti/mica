import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FrameHarness from "./fixtures/FrameHarness.svelte";

const frame = () => document.querySelector<HTMLElement>(".mica-canvas-frame")!;
const head = () => frame().querySelector(".mica-canvas-frame-head")!;
const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 2000, height: 1000 }),
  );
});
afterEach(async () => {
  vi.restoreAllMocks();
  await new Promise((done) => setTimeout(done));
});

async function drag(target: Element, by: [number, number]) {
  await fireEvent.pointerDown(target, {
    pointerId: 1,
    button: 0,
    clientX: 300,
    clientY: 300,
  });
  await fireEvent.pointerMove(window, {
    pointerId: 1,
    clientX: 300 + by[0],
    clientY: 300 + by[1],
  });
  await fireEvent.pointerUp(window, { pointerId: 1 });
}

describe("lanes", () => {
  it("draws as a lane with a hint, read after its name", () => {
    render(FrameHarness, {
      props: { frame: { lane: true, hint: "Sets Done" } },
    });
    expect(frame()).toHaveClass("lane");
    expect(head().querySelector(".mica-canvas-frame-hint")!.textContent).toBe(
      "Sets Done",
    );
    expect(frame()).toHaveAccessibleName("Group, 1 item. Sets Done");
  });

  it("calls onadd with the items a move brings in, after onmove", async () => {
    const calls: string[] = [];
    const onadd = vi.fn(() => calls.push("add"));
    const onmove = vi.fn(() => calls.push("move"));
    render(FrameHarness, { props: { onmove, frame: { lane: true, onadd } } });
    // b, at x 600, comes into the frame (0 to 400).
    await drag(item("b"), [-400, 0]);
    expect(onadd).toHaveBeenCalledExactlyOnceWith(["b"]);
    expect(calls).toEqual(["move", "add"]);
  });

  it("leaves onadd alone for moves inside it, out of it, and of the frame", async () => {
    const onadd = vi.fn();
    render(FrameHarness, { props: { frame: { onadd } } });
    await drag(item("a"), [64, 32]);
    await drag(head(), [64, 0]);
    await drag(item("a"), [800, 0]);
    expect(onadd).not.toHaveBeenCalled();
  });

  it("takes items moved with the keys, once Shift is let go", async () => {
    const onadd = vi.fn();
    render(FrameHarness, { props: { frame: { onadd } } });
    item("b").focus();
    for (let i = 0; i < 30; i++)
      await fireEvent.keyDown(item("b"), { key: "ArrowLeft", shiftKey: true });
    expect(onadd).not.toHaveBeenCalled();
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(onadd).toHaveBeenCalledExactlyOnceWith(["b"]);
  });
});
