import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ConnectorHarness from "./fixtures/ConnectorHarness.svelte";

const item = (id: string) => screen.getByRole("button", { name: `Item ${id}` });
const handles = (id: string) =>
  item(id).querySelectorAll<HTMLElement>(".mica-canvas-item-link");
const handle = (id: string, side: string) =>
  item(id).querySelector<HTMLElement>(
    `.mica-canvas-item-link[data-side="${side}"]`,
  )!;
const preview = () => document.querySelector(".mica-canvas-surface-linking");

// The surface sits at the page's top-left at 100%, so client points are canvas points.
beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 1000, height: 1000 }),
  );
});
afterEach(async () => {
  vi.restoreAllMocks();
  await new Promise((done) => setTimeout(done));
});

async function draw(to: [number, number], from: [number, number] = [110, 20]) {
  await fireEvent.pointerDown(handle("a", "right"), {
    pointerId: 1,
    button: 0,
    clientX: from[0],
    clientY: from[1],
  });
  await fireEvent.pointerMove(window, {
    pointerId: 1,
    clientX: to[0],
    clientY: to[1],
  });
}

describe("drawing a connector out of an item", () => {
  it("shows handles on an item selected alone, only with onconnect", async () => {
    const { rerender } = render(ConnectorHarness, { props: { links: [] } });
    await fireEvent.click(item("a"));
    expect(handles("a")).toHaveLength(0);
    await rerender({ onconnect: vi.fn() });
    expect(handles("a")).toHaveLength(4);
    await fireEvent.click(item("b"), { shiftKey: true });
    expect(handles("a")).toHaveLength(0);
    // Not in the overview, where they would dwarf the item.
    await fireEvent.click(item("a"));
    await rerender({ onconnect: vi.fn(), scale: 0.3 });
    expect(handles("a")).toHaveLength(0);
  });

  it("shows handles while a mouse is over an item", async () => {
    render(ConnectorHarness, { props: { links: [], onconnect: vi.fn() } });
    await fireEvent.pointerEnter(item("c"), { pointerType: "mouse" });
    expect(handles("c")).toHaveLength(4);
    await fireEvent.pointerLeave(item("c"), { pointerType: "mouse" });
    expect(handles("c")).toHaveLength(0);
  });

  it("drags out a connector and drops it on another item", async () => {
    const onconnect = vi.fn();
    render(ConnectorHarness, { props: { links: [], onconnect } });
    await fireEvent.click(item("a"));
    await draw([310, 20]);
    expect(item("b")).toHaveClass("link-target");
    expect(preview()).not.toBeNull();
    expect(onconnect).not.toHaveBeenCalled();
    await fireEvent.pointerUp(window, {
      pointerId: 1,
      clientX: 310,
      clientY: 20,
    });
    expect(onconnect).toHaveBeenCalledWith({
      from: "a",
      to: "b",
      at: { x: 310, y: 20 },
      fromSide: "right",
      toSide: "left",
    });
    expect(preview()).toBeNull();
    expect(item("b")).not.toHaveClass("link-target");
  });

  it("drops on the ground with no item, and makes nothing from a press", async () => {
    const onconnect = vi.fn();
    render(ConnectorHarness, { props: { links: [], onconnect } });
    await fireEvent.click(item("a"));
    await draw([200, 300]);
    await fireEvent.pointerUp(window, {
      pointerId: 1,
      clientX: 200,
      clientY: 300,
    });
    expect(onconnect).toHaveBeenCalledWith({
      from: "a",
      to: undefined,
      at: { x: 200, y: 300 },
      fromSide: "right",
      toSide: undefined,
    });
    await fireEvent.click(item("a"));
    await draw([111, 20]);
    await fireEvent.pointerUp(window, {
      pointerId: 1,
      clientX: 111,
      clientY: 20,
    });
    expect(onconnect).toHaveBeenCalledOnce();
  });

  it("draws one from the keyboard: L, the arrows, then Enter", async () => {
    const onconnect = vi.fn();
    render(ConnectorHarness, { props: { links: [], onconnect } });
    await fireEvent.keyDown(item("a"), { key: "l" });
    expect(screen.getByText(/^Connecting from Item a\./)).toBeInTheDocument();
    // Enter waits until an item is picked.
    await fireEvent.keyDown(item("a"), { key: "Enter" });
    expect(onconnect).not.toHaveBeenCalled();
    await fireEvent.keyDown(item("a"), { key: "ArrowDown" });
    expect(item("c")).toHaveClass("link-target");
    // From there, up is b: the item it starts from is never picked.
    await fireEvent.keyDown(item("a"), { key: "ArrowUp" });
    expect(item("b")).toHaveClass("link-target");
    expect(item("c")).not.toHaveClass("link-target");
    expect(screen.getByText("To Item b")).toBeInTheDocument();
    await fireEvent.keyDown(item("a"), { key: "Enter" });
    expect(onconnect).toHaveBeenCalledWith(
      expect.objectContaining({
        from: "a",
        to: "b",
        fromSide: "right",
        toSide: "left",
      }),
    );
  });

  it("puts the keys back with Esc, and needs onconnect", async () => {
    const onconnect = vi.fn();
    const { rerender } = render(ConnectorHarness, { props: { links: [] } });
    await fireEvent.keyDown(item("a"), { key: "l" });
    await fireEvent.keyDown(item("a"), { key: "ArrowRight" });
    // Without onconnect, L does nothing and the arrows move focus as before.
    expect(document.activeElement).toBe(item("b"));
    await rerender({ onconnect });
    await fireEvent.keyDown(item("a"), { key: "l" });
    await fireEvent.keyDown(item("a"), { key: "ArrowRight" });
    await fireEvent.keyDown(item("a"), { key: "Escape" });
    expect(item("b")).not.toHaveClass("link-target");
    await fireEvent.keyDown(item("a"), { key: "Enter" });
    expect(onconnect).not.toHaveBeenCalled();
  });
});
