import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import CanvasItem from "./CanvasItem.svelte";
import ItemsHarness from "./fixtures/ItemsHarness.svelte";

const items = [
  { id: "a", x: 0, y: 0, width: 100 },
  { id: "b", x: 200, y: 0, width: 100 },
  { id: "c", x: 0, y: 200, width: 100 },
  { id: "far", x: 5000, y: 5000, width: 100 },
];
const selectedOf = (c: HTMLElement) =>
  c.querySelector("output")!.dataset.selected!.split(",").filter(Boolean);
const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });

const here = dirname(fileURLToPath(import.meta.url));

describe("CanvasItem", () => {
  it("takes a tint, as a label hue, a state or any CSS color", () => {
    render(CanvasItem, {
      props: { id: "a", label: "Teal", x: 0, y: 0, width: 120, tint: "teal" },
    });
    const box = screen.getByRole("button", { name: "Teal" });
    expect(box).toHaveClass("tinted");
    expect(box.style.getPropertyValue("--mica-canvas-tint")).toBe(
      "var(--mica-label-teal)",
    );
    expect(box.style.getPropertyValue("--mica-canvas-tint-soft")).toBe(
      "var(--mica-label-teal-soft)",
    );
    render(CanvasItem, {
      props: { id: "b", label: "Plain", x: 0, y: 0, width: 120 },
    });
    expect(screen.getByRole("button", { name: "Plain" })).not.toHaveClass(
      "tinted",
    );
  });

  it("places its box in canvas units and names it", () => {
    render(CanvasItem, {
      props: { id: "a", label: "Plan", x: 10, y: 20, width: 120, height: 60 },
    });
    const box = screen.getByRole("button", { name: "Plan" });
    expect(box).toHaveClass("mica-canvas-item");
    expect(box).toHaveAttribute("data-id", "a");
    expect(box.style.left).toBe("10px");
    expect(box.style.top).toBe("20px");
    expect(box.style.width).toBe("120px");
    expect(box.style.height).toBe("60px");
    expect(box).toHaveAttribute("aria-pressed", "false");
  });

  it("selects on a click, and Shift-click adds or takes away", async () => {
    const { container } = render(ItemsHarness, { props: { items } });
    await fireEvent.click(item("a"));
    expect(selectedOf(container)).toEqual(["a"]);
    expect(item("a")).toHaveAttribute("aria-pressed", "true");
    expect(item("a")).toHaveTextContent("a (selected)");
    await fireEvent.click(item("b"), { shiftKey: true });
    expect(selectedOf(container)).toEqual(["a", "b"]);
    await fireEvent.click(item("a"), { shiftKey: true });
    expect(selectedOf(container)).toEqual(["b"]);
    await fireEvent.click(item("c"));
    expect(selectedOf(container)).toEqual(["c"]);
  });

  it("selects with Space, all with Ctrl+A, none with Esc", async () => {
    const { container } = render(ItemsHarness, { props: { items } });
    await fireEvent.keyDown(item("b"), { key: " " });
    expect(selectedOf(container)).toEqual(["b"]);
    await fireEvent.keyDown(item("b"), { key: "a", ctrlKey: true });
    expect(selectedOf(container).sort()).toEqual(["a", "b", "c", "far"]);
    await fireEvent.keyDown(item("b"), { key: "Escape" });
    expect(selectedOf(container)).toEqual([]);
  });

  it("opens on Enter and a double click", async () => {
    const onopen = vi.fn();
    render(ItemsHarness, { props: { items, onopen } });
    await fireEvent.keyDown(item("a"), { key: "Enter" });
    await fireEvent.dblClick(item("b"));
    expect(onopen.mock.calls).toEqual([["a"], ["b"]]);
  });

  it("moves focus to the nearest item with the arrow keys", async () => {
    render(ItemsHarness, { props: { items } });
    item("a").focus();
    await fireEvent.keyDown(item("a"), { key: "ArrowRight" });
    expect(item("b")).toHaveFocus();
    await fireEvent.keyDown(item("b"), { key: "ArrowDown" });
    expect(item("c")).toHaveFocus();
    await fireEvent.keyDown(item("c"), { key: "ArrowUp" });
    expect(item("a")).toHaveFocus();
    // Nothing that way: focus stays.
    await fireEvent.keyDown(item("a"), { key: "ArrowLeft" });
    expect(item("a")).toHaveFocus();
  });

  it("draws only the content of items on screen", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(400);
    vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private callback: () => void) {}
        observe() {
          this.callback();
        }
        disconnect() {}
      },
    );
    render(ItemsHarness, { props: { items } });
    expect(item("a")).toHaveTextContent("a");
    expect(item("far")).toBeEmptyDOMElement();
    expect(item("far").style.height).toBe("40px");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("clears the selection on a click on the ground", async () => {
    const { container } = render(ItemsHarness, { props: { items } });
    await fireEvent.click(item("a"));
    const surface = screen.getByRole("group", { name: "Canvas" });
    await fireEvent.pointerDown(surface, { pointerId: 1, button: 0 });
    await fireEvent.pointerUp(surface, { pointerId: 1 });
    expect(selectedOf(container)).toEqual([]);
  });

  it("selects what a Shift-drag box on the ground touches", async () => {
    const { container } = render(ItemsHarness, { props: { items } });
    const surface = screen.getByRole("group", { name: "Canvas" });
    await fireEvent.pointerDown(surface, {
      pointerId: 1,
      button: 0,
      shiftKey: true,
      clientX: -10,
      clientY: -10,
    });
    await fireEvent.pointerMove(surface, {
      pointerId: 1,
      clientX: 250,
      clientY: 20,
    });
    expect(container.querySelector(".mica-canvas-surface-box")).toBeTruthy();
    expect(selectedOf(container)).toEqual(["a", "b"]);
    await fireEvent.keyDown(surface, { key: "Escape" });
    expect(selectedOf(container)).toEqual([]);
  });

  it("draws a box with a plain drag when ground is select", async () => {
    const { container } = render(ItemsHarness, {
      props: { items, ground: "select" },
    });
    const surface = screen.getByRole("group", { name: "Canvas" });
    await fireEvent.pointerDown(surface, {
      pointerId: 1,
      button: 0,
      clientX: -10,
      clientY: 150,
    });
    await fireEvent.pointerMove(surface, {
      pointerId: 1,
      clientX: 20,
      clientY: 260,
    });
    await fireEvent.pointerUp(surface, {
      pointerId: 1,
      clientX: 20,
      clientY: 260,
    });
    expect(selectedOf(container)).toEqual(["c"]);
    expect(container.querySelector(".mica-canvas-surface-box")).toBeNull();
  });

  it("has a Card in it fill the height it is given", () => {
    const source = readFileSync(join(here, "./CanvasItem.svelte"), "utf8");
    const card = source.match(
      /\.mica-canvas-item > :global\(\.mica-card\) \{([^}]*)\}/,
    )![1]!;
    expect(card).toContain("height: 100%;");
    expect(card).toContain("box-sizing: border-box;");
  });
});
