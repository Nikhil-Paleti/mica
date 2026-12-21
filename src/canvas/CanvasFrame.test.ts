import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FrameHarness from "./fixtures/FrameHarness.svelte";

const frame = () => document.querySelector<HTMLElement>(".mica-canvas-frame")!;
const head = () => frame().querySelector(".mica-canvas-frame-head")!;
const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });
const surface = () => screen.getByRole("group", { name: "Canvas" });
const selection = () =>
  document.querySelector("output")!.getAttribute("data-selected");

beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 1000 }),
  );
});
afterEach(async () => {
  vi.restoreAllMocks();
  await new Promise((done) => setTimeout(done));
});

describe("CanvasFrame", () => {
  it("keeps its name's size until the overview, then lifts it above", () => {
    const { unmount } = render(FrameHarness, { props: { scale: 0.5 } });
    expect(head()).not.toHaveClass("mica-canvas-readable");
    expect(head()).not.toHaveClass("above");
    unmount();
    render(FrameHarness, { props: { scale: 0.2 } });
    expect(head()).toHaveClass("mica-canvas-readable");
    expect(head()).toHaveClass("above");
  });

  it("shows its name and counts the items whose middle is inside it", () => {
    render(FrameHarness);
    expect(head().textContent).toContain("Group");
    expect(frame().querySelector(".mica-canvas-frame-count")!.textContent).toBe(
      "1",
    );
    expect(frame()).toHaveAccessibleName("Group, 1 item");
  });

  it("takes a count and words of the app's", () => {
    render(FrameHarness, {
      props: {
        frame: { count: 7, labels: { count: (n: number) => `${n} cards` } },
      },
    });
    expect(frame()).toHaveAccessibleName("Group, 7 cards");
  });

  it("colors its wash, line and dot from a hue name or any CSS color", () => {
    render(FrameHarness, { props: { frame: { color: "teal" } } });
    expect(frame().parentElement!.style.getPropertyValue("--hue")).toBe(
      "var(--mica-label-teal)",
    );
  });

  it("moves what sits in it along, in one onmove", async () => {
    const onmove = vi.fn();
    render(FrameHarness, { props: { onmove } });
    await fireEvent.pointerDown(head(), {
      pointerId: 1,
      button: 0,
      clientX: 100,
      clientY: 20,
    });
    await fireEvent.pointerMove(window, {
      pointerId: 1,
      clientX: 164,
      clientY: 52,
    });
    // The item inside draws moved too, before anything is committed.
    expect(item("a").style.left).toBe("96px");
    expect(item("b").style.left).toBe("600px");
    await fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onmove).toHaveBeenCalledOnce();
    expect(onmove.mock.calls[0]![0]).toEqual([
      { id: "f", x: 64, y: 32 },
      { id: "a", x: 96, y: 96 },
    ]);
  });

  it("moves its contents with Shift and the arrows too", async () => {
    const onmove = vi.fn();
    render(FrameHarness, { props: { onmove } });
    await fireEvent.keyDown(frame(), { key: "ArrowRight", shiftKey: true });
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(onmove.mock.calls[0]![0]).toEqual([
      { id: "f", x: 16, y: 0 },
      { id: "a", x: 48, y: 64 },
    ]);
  });

  it("is picked by a selection box only when the box takes in all of it", async () => {
    render(FrameHarness);
    const box = async (to: [number, number]) => {
      await fireEvent.pointerDown(surface(), {
        pointerId: 1,
        button: 0,
        shiftKey: true,
        clientX: -10,
        clientY: -10,
      });
      await fireEvent.pointerMove(surface(), {
        pointerId: 1,
        clientX: to[0],
        clientY: to[1],
      });
      await fireEvent.pointerUp(surface(), { pointerId: 1 });
    };
    await box([200, 150]);
    expect(selection()).toBe("a");
    await fireEvent.keyDown(surface(), { key: "Escape" });
    await box([420, 220]);
    expect(selection()).toBe("f,a");
  });

  it("draws no connector handles and is skipped by the arrows", async () => {
    render(FrameHarness, { props: { onconnect: () => {} } });
    await fireEvent.pointerEnter(frame(), { pointerType: "mouse" });
    expect(frame().querySelector(".mica-canvas-item-link")).toBeNull();
    item("b").focus();
    await fireEvent.keyDown(item("b"), { key: "ArrowLeft" });
    expect(document.activeElement).toBe(item("a"));
  });
});
