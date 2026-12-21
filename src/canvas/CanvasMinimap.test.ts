import { fireEvent, render } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MinimapHarness from "./fixtures/MinimapHarness.svelte";

const map = () => document.querySelector<HTMLElement>(".mica-canvas-minimap")!;
const view = () => document.querySelector("output")!.getAttribute("data-view");

// Every element measures 200 by 100: the surface, and the map in it.
beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private seen: () => void) {}
      observe() {
        this.seen();
      }
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 200, height: 100 }),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("CanvasMinimap", () => {
  it("draws frames in their color, items in gray, and the view", () => {
    render(MinimapHarness);
    const frame = map().querySelector<SVGRectElement>("rect.frame")!;
    expect(frame.style.getPropertyValue("--hue")).toBe(
      "var(--mica-label-teal)",
    );
    expect(map().querySelectorAll("rect.item")).toHaveLength(2);
    // A tinted item draws in its tint.
    const tinted = map().querySelector<SVGRectElement>("rect.item.tinted")!;
    expect(tinted.style.getPropertyValue("--hue")).toBe(
      "var(--mica-label-amber)",
    );
    const shown = map().querySelector("rect.view")!;
    expect(Number(shown.getAttribute("width"))).toBeGreaterThan(0);
    // The frame starts at the canvas origin, as the view does.
    expect(shown.getAttribute("x")).toBe(frame.getAttribute("x"));
  });

  it("is hidden from screen readers", () => {
    render(MinimapHarness);
    expect(map()).toHaveAttribute("aria-hidden", "true");
  });

  it("moves the view to where it is pressed and dragged", async () => {
    render(MinimapHarness);
    // The map shows x -52 to 1352 (all, grown 4%) at 1404 / 200 per pixel.
    await fireEvent.pointerDown(map(), {
      pointerId: 1,
      button: 0,
      clientX: 100,
      clientY: 50,
    });
    const [x1, y1] = view()!.split(",").map(Number);
    // Centered on the middle of what the map shows.
    expect(x1! + 100).toBeCloseTo(650, 0);
    expect(y1! + 50).toBeCloseTo(450, 0);
    await fireEvent.pointerMove(map(), {
      pointerId: 1,
      clientX: 10,
      clientY: 50,
    });
    const [x2] = view()!.split(",").map(Number);
    expect(x2!).toBeLessThan(x1!);
    await fireEvent.pointerUp(map(), { pointerId: 1 });
    await fireEvent.pointerMove(map(), {
      pointerId: 1,
      clientX: 150,
      clientY: 50,
    });
    expect(view()!.split(",").map(Number)[0]).toBe(x2);
  });
});
