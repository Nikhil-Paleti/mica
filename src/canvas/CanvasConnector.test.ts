import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ConnectorHarness from "./fixtures/ConnectorHarness.svelte";

const link = (id: string) => screen.getByTestId(id);
const path = (id: string) =>
  link(id).querySelector(".mica-canvas-connector-path")?.getAttribute("d");
const arrows = (id: string) =>
  link(id).querySelectorAll(".mica-canvas-connector-arrow").length;
const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });

// The surface has a size, so what is off screen counts as off screen.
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
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 800, height: 600 }),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("CanvasConnector", () => {
  it("joins the sides two items face each other on", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          { id: "ab", from: "a", to: "b" },
          { id: "ac", from: "a", to: "c" },
        ],
      },
    });
    // a is 100 by 40 at 0,0; b at 300,0; c at 0,200.
    expect(path("ab")).toMatch(/^M100 20C.* 300 20$/);
    expect(path("ac")).toMatch(/^M50 40C.* 50 200$/);
  });

  it("takes sides it is given, and points as ends", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          { id: "ab", from: "a", to: "b", fromSide: "bottom", toSide: "top" },
          { id: "pt", from: "a", to: { x: 50, y: 400 } },
        ],
      },
    });
    expect(path("ab")).toMatch(/^M50 40C.* 350 0$/);
    expect(path("pt")).toMatch(/^M50 40C.* 50 400$/);
  });

  it("draws an arrow at the end by default, and at either end on request", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          { id: "one", from: "a", to: "b" },
          { id: "none", from: "a", to: "b", end: "none" },
          { id: "both", from: "a", to: "b", start: "arrow" },
        ],
      },
    });
    expect(arrows("one")).toBe(1);
    expect(arrows("none")).toBe(0);
    expect(arrows("both")).toBe(2);
  });

  it("marks its line style", () => {
    render(ConnectorHarness, {
      props: { links: [{ id: "ab", from: "a", to: "b", line: "dotted" }] },
    });
    expect(link("ab")).toHaveClass("mica-canvas-connector");
    expect(link("ab")).toHaveAttribute("data-line", "dotted");
  });

  it("follows an item while it moves", async () => {
    render(ConnectorHarness, {
      props: { links: [{ id: "ab", from: "a", to: "b" }] },
    });
    // Shift and an arrow move it a grid step, drawn before it is committed.
    await fireEvent.keyDown(item("b"), { key: "ArrowDown", shiftKey: true });
    expect(path("ab")).toMatch(/ 300 36$/);
    await fireEvent.keyUp(window, { key: "Shift" });
    expect(path("ab")).toMatch(/ 300 36$/);
  });

  it("draws nothing while an end is missing or off screen", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          { id: "gone", from: "a", to: "nobody" },
          { id: "far", from: "far", to: { x: 5200, y: 5000 } },
          { id: "across", from: "a", to: "far" },
        ],
      },
    });
    expect(path("gone")).toBeUndefined();
    expect(path("far")).toBeUndefined();
    // One end on screen is enough.
    expect(path("across")).toBeDefined();
  });

  it("shows a label at its middle, but not in the overview", async () => {
    const { rerender } = render(ConnectorHarness, {
      props: { links: [{ id: "ab", from: "a", to: "b", label: "blocks" }] },
    });
    const pill = () =>
      link("ab").querySelector(".mica-canvas-connector-label") as HTMLElement;
    expect(pill()).toHaveTextContent("blocks");
    expect(pill().style.left).toBe("200px");
    expect(pill().style.top).toBe("20px");
    await rerender({ scale: 0.3 });
    expect(link("ab")).toHaveAttribute("data-detail", "overview");
    expect(pill()).toBeNull();
  });
});
