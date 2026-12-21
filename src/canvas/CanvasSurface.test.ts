import { fireEvent, render, screen } from "@testing-library/svelte";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import CanvasSurface from "./CanvasSurface.svelte";
import SurfaceHarness from "./fixtures/SurfaceHarness.svelte";

/** The view the harness has bound: [x, y, scale]. */
const viewOf = (c: HTMLElement) =>
  c.querySelector("output")!.dataset.view!.split(",").map(Number);
const surfaceOf = () => screen.getByRole("group", { name: "Canvas" });

afterEach(() => vi.restoreAllMocks());

describe("CanvasSurface", () => {
  it("draws a focusable canvas with its world moved by the view", () => {
    const { container } = render(CanvasSurface, {
      props: { label: "Canvas", x: 10, y: 20, scale: 2 },
    });
    const surface = surfaceOf();
    expect(surface).toHaveAttribute("aria-roledescription", "canvas");
    expect(surface).toHaveAttribute("tabindex", "0");
    expect(surface).toHaveAccessibleDescription(/Arrow keys move the view/);
    const world = container.querySelector<HTMLElement>(
      ".mica-canvas-surface-world",
    )!;
    expect(world.style.transform).toBe("scale(2) translate(-10px, -20px)");
    expect(surface).toHaveClass("dotted");
  });

  it("leaves the dots off with dots={false}", () => {
    render(CanvasSurface, { props: { label: "Canvas", dots: false } });
    expect(surfaceOf()).not.toHaveClass("dotted");
  });

  it("pans with the arrow keys from the ground, further with Shift", async () => {
    const { container } = render(SurfaceHarness);
    await fireEvent.keyDown(surfaceOf(), { key: "ArrowRight" });
    expect(viewOf(container)).toEqual([48, 0, 1]);
    await fireEvent.keyDown(surfaceOf(), { key: "ArrowUp", shiftKey: true });
    expect(viewOf(container)).toEqual([48, -240, 1]);
  });

  it("zooms with plus and minus, goes to 100% with 0, and says the zoom", async () => {
    const { container } = render(SurfaceHarness);
    await fireEvent.keyDown(surfaceOf(), { key: "+" });
    expect(viewOf(container)[2]).toBe(1.25);
    await fireEvent.keyDown(surfaceOf(), { key: "-" });
    await fireEvent.keyDown(surfaceOf(), { key: "-" });
    expect(viewOf(container)[2]).toBe(0.8);
    expect(screen.getByText("Zoom 80%")).toBeTruthy();
    await fireEvent.keyDown(surfaceOf(), { key: "0" });
    expect(viewOf(container)[2]).toBe(1);
  });

  it("keeps the zoom between min and max", async () => {
    const { container } = render(SurfaceHarness, {
      props: { max: 1.1, min: 0.9 },
    });
    await fireEvent.keyDown(surfaceOf(), { key: "+" });
    expect(viewOf(container)[2]).toBe(1.1);
    await fireEvent.keyDown(surfaceOf(), { key: "-" });
    await fireEvent.keyDown(surfaceOf(), { key: "-" });
    expect(viewOf(container)[2]).toBe(0.9);
  });

  it("leaves keys alone while typing in a field on the canvas", async () => {
    const { container } = render(SurfaceHarness);
    const input = document.createElement("input");
    surfaceOf().append(input);
    await fireEvent.keyDown(input, { key: "+" });
    expect(viewOf(container)[2]).toBe(1);
  });

  it("scrolls with the wheel and zooms with Ctrl and the wheel", async () => {
    const { container } = render(SurfaceHarness);
    await fireEvent.wheel(surfaceOf(), { deltaX: 10, deltaY: 30 });
    expect(viewOf(container)).toEqual([10, 30, 1]);
    await fireEvent.wheel(surfaceOf(), { deltaY: 40, shiftKey: true });
    expect(viewOf(container)).toEqual([50, 30, 1]);
    await fireEvent.wheel(surfaceOf(), { deltaY: -10, ctrlKey: true });
    expect(viewOf(container)[2]).toBeCloseTo(Math.exp(0.1));
  });

  it("zooms with the wheel alone when wheel is zoom", async () => {
    const { container } = render(SurfaceHarness, { props: { wheel: "zoom" } });
    await fireEvent.wheel(surfaceOf(), { deltaY: 100 });
    expect(viewOf(container)[2]).toBeCloseTo(Math.exp(-0.2));
  });

  it("pans when the ground is dragged", async () => {
    const { container } = render(SurfaceHarness);
    const surface = surfaceOf();
    await fireEvent.pointerDown(surface, {
      pointerId: 1,
      button: 0,
      clientX: 100,
      clientY: 100,
    });
    await fireEvent.pointerMove(surface, {
      pointerId: 1,
      clientX: 70,
      clientY: 90,
    });
    expect(viewOf(container)).toEqual([30, 10, 1]);
    expect(surface).toHaveClass("panning");
    await fireEvent.pointerUp(surface, { pointerId: 1 });
    expect(surface).not.toHaveClass("panning");
  });

  it("leaves presses on the overlay to what it holds", async () => {
    const { createRawSnippet } = await import("svelte");
    const overlay = createRawSnippet(() => ({
      render: () => "<button>Zoom in</button>",
    }));
    const { container } = render(SurfaceHarness, { props: { overlay } });
    const button = screen.getByRole("button", { name: "Zoom in" });
    await fireEvent.pointerDown(button, { pointerId: 1, button: 0 });
    await fireEvent.pointerMove(surfaceOf(), { pointerId: 1, clientX: 50 });
    expect(viewOf(container)).toEqual([0, 0, 1]);
  });

  it("zooms with two fingers, keeping the point between them still", async () => {
    const { container } = render(SurfaceHarness);
    const surface = surfaceOf();
    const touch = { pointerType: "touch" };
    await fireEvent.pointerDown(surface, {
      ...touch,
      pointerId: 1,
      clientX: 40,
      clientY: 50,
    });
    await fireEvent.pointerDown(surface, {
      ...touch,
      pointerId: 2,
      clientX: 60,
      clientY: 50,
    });
    await fireEvent.pointerMove(surface, {
      ...touch,
      pointerId: 2,
      clientX: 80,
      clientY: 50,
    });
    const [x, y, scale] = viewOf(container);
    expect(scale).toBe(2);
    // The midpoint moved from 50 to 60 and the canvas point 50 stays under it.
    expect(x! + 60 / scale!).toBeCloseTo(50);
    expect(y! + 50 / scale!).toBeCloseTo(50);
  });

  it("fits what it is given, and moves the least to reveal a box", async () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
    const observers: (() => void)[] = [];
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          observers.push(callback);
        }
        observe() {
          observers.at(-1)!();
        }
        disconnect() {}
      },
    );
    const { container, component } = render(SurfaceHarness);
    const surface = (
      component as unknown as { api: () => CanvasSurface }
    ).api() as unknown as {
      fit: (r: object) => void;
      reveal: (r: object) => void;
    };
    surface.fit({ x: 0, y: 0, width: 608, height: 404 });
    flushSync();
    expect(viewOf(container)[2]).toBe(0.5);
    surface.reveal({ x: 1000, y: 0, width: 10, height: 10 });
    flushSync();
    const [x, , scale] = viewOf(container);
    // The box's right edge now sits 24px in from the view's right edge.
    expect((1010 - x!) * scale!).toBeCloseTo(400 - 24);
    vi.unstubAllGlobals();
  });
});
