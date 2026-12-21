import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import ResizeHarness from "./fixtures/ResizeHarness.svelte";

const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });
const handle = (name: string) =>
  item("a").querySelector<HTMLElement>(`[data-handle="${name}"]`)!;
const box = (id: string) => {
  const s = item(id).style;
  return [s.left, s.top, s.width, s.height].map((v) => parseFloat(v));
};

afterEach(() => vi.restoreAllMocks());

describe("resizing canvas items", () => {
  it("shows handles only on a resizable item selected alone", async () => {
    render(ResizeHarness);
    expect(handle("se")).toBeNull();
    await fireEvent.click(item("a"));
    expect(item("a").querySelectorAll(".mica-canvas-item-handle")).toHaveLength(
      8,
    );
    await fireEvent.click(item("b"), { shiftKey: true });
    expect(handle("se")).toBeNull();
    await fireEvent.click(item("b"));
    expect(item("b").querySelector(".mica-canvas-item-handle")).toBeNull();
  });

  it("drags a corner, snapped, and commits once on release", async () => {
    const onresize = vi.fn();
    render(ResizeHarness, { props: { onresize } });
    await fireEvent.click(item("a"));
    await fireEvent.pointerDown(handle("se"), {
      pointerId: 1,
      button: 0,
      clientX: 160,
      clientY: 64,
    });
    await fireEvent.pointerMove(window, {
      pointerId: 1,
      clientX: 230,
      clientY: 100,
    });
    expect(box("a")).toEqual([0, 0, 224, 96]);
    expect(item("a")).toHaveClass("resizing");
    expect(onresize).not.toHaveBeenCalled();
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onresize).toHaveBeenCalledOnce();
    expect(onresize).toHaveBeenCalledWith("a", {
      x: 0,
      y: 0,
      width: 224,
      height: 96,
    });
  });

  it("moves the left and top edges, and keeps the least size", async () => {
    const onresize = vi.fn();
    render(ResizeHarness, { props: { onresize, snap: false } });
    await fireEvent.click(item("a"));
    await fireEvent.pointerDown(handle("nw"), { pointerId: 1, button: 0 });
    await fireEvent.pointerMove(window, {
      pointerId: 1,
      clientX: 500,
      clientY: -10,
    });
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onresize).toHaveBeenCalledWith("a", {
      x: 112,
      y: -10,
      width: 48,
      height: 74,
    });
  });

  it("resizes with Alt, Shift and the arrows, committing when Shift is let go", async () => {
    const onresize = vi.fn();
    render(ResizeHarness, { props: { onresize } });
    const keys = { shiftKey: true, altKey: true };
    await fireEvent.keyDown(item("a"), { key: "ArrowRight", ...keys });
    await fireEvent.keyDown(item("a"), { key: "ArrowDown", ...keys });
    expect(box("a")).toEqual([0, 0, 176, 80]);
    expect(onresize).not.toHaveBeenCalled();
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(onresize).toHaveBeenCalledOnce();
    expect(screen.getByText("Resized")).toBeTruthy();
  });

  it("puts the size back on Esc", async () => {
    const onresize = vi.fn();
    render(ResizeHarness, { props: { onresize } });
    const keys = { shiftKey: true, altKey: true };
    await fireEvent.keyDown(item("a"), { key: "ArrowRight", ...keys });
    await fireEvent.keyDown(item("a"), { key: "Escape" });
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(box("a")).toEqual([0, 0, 160, 64]);
    expect(onresize).not.toHaveBeenCalled();
  });
});
