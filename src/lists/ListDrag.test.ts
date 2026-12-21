import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ListDragHarness from "./fixtures/ListDragHarness.svelte";

const rows = () =>
  [...document.querySelectorAll<HTMLElement>("[data-drag-id]")].map(
    (row) => row.dataset.dragId,
  );
const handle = (row: string) =>
  screen.getByRole("button", { name: `Move ${row}` });
const frame = () => new Promise((done) => requestAnimationFrame(done));

// Dragging with a pointer needs real layout (Sortable hit-tests with
// elementFromPoint), so drops are checked in a browser; see the PR.
describe("ListDrag", () => {
  it("marks rows and groups for dragging", () => {
    render(ListDragHarness);
    expect(rows()).toEqual(["a1", "a2", "b1"]);
    const lists = document.querySelectorAll<HTMLElement>("[data-drag-group]");
    expect([...lists].map((l) => l.dataset.dragGroup)).toEqual(["a", "b"]);
  });

  it("moves a row down and on into the next group from the keyboard", async () => {
    const onmove = vi.fn();
    render(ListDragHarness, { props: { onmove } });
    const user = userEvent.setup();
    handle("a1").focus();
    await user.keyboard(" ");
    expect(handle("a1")).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowDown}");
    expect(onmove).toHaveBeenLastCalledWith({
      id: "a1",
      from: "a",
      to: "a",
      index: 1,
    });
    await frame();
    await user.keyboard("{ArrowDown}");
    expect(onmove).toHaveBeenLastCalledWith({
      id: "a1",
      from: "a",
      to: "b",
      index: 0,
    });
    await frame();
    expect(rows()).toEqual(["a2", "a1", "b1"]);
    expect(handle("a1")).toHaveFocus();
    expect(handle("a1")).toHaveAttribute("aria-pressed", "true");
    await user.keyboard(" ");
    expect(handle("a1")).toHaveAttribute("aria-pressed", "false");
    expect(
      screen.getByText("Dropped in Bravo, position 1"),
    ).toBeInTheDocument();
  });

  it("goes to the end of the group above from the top", async () => {
    const onmove = vi.fn();
    render(ListDragHarness, { props: { onmove } });
    const user = userEvent.setup();
    handle("b1").focus();
    await user.keyboard(" {ArrowUp}");
    expect(onmove).toHaveBeenLastCalledWith({
      id: "b1",
      from: "b",
      to: "a",
      index: 2,
    });
    await frame();
    expect(rows()).toEqual(["a1", "a2", "b1"]);
    // At the very top it stays.
    handle("a1").focus();
    onmove.mockClear();
    await user.keyboard(" {ArrowUp}{ArrowLeft}");
    expect(onmove).not.toHaveBeenCalled();
  });

  it("puts a row back with Escape", async () => {
    const onmove = vi.fn();
    render(ListDragHarness, { props: { onmove } });
    const user = userEvent.setup();
    handle("a1").focus();
    await user.keyboard(" {ArrowDown}");
    await frame();
    await user.keyboard("{ArrowDown}");
    await frame();
    await user.keyboard("{Escape}");
    expect(onmove).toHaveBeenLastCalledWith({
      id: "a1",
      from: "b",
      to: "a",
      index: 0,
    });
    await frame();
    expect(rows()).toEqual(["a1", "a2", "b1"]);
    expect(
      screen.getByText("Put back in Alpha, position 1"),
    ).toBeInTheDocument();
  });

  it("skips a collapsed group from the keyboard", async () => {
    const onmove = vi.fn();
    render(ListDragHarness, { props: { onmove, collapsed: true } });
    const user = userEvent.setup();
    expect(rows()).toEqual(["a1", "a2"]);
    handle("a2").focus();
    await user.keyboard(" {ArrowDown}");
    expect(onmove).not.toHaveBeenCalled();
  });

  it("makes each keyed group's header a place to drop, folded too", () => {
    render(ListDragHarness, { props: { collapsed: true } });
    const heads = document.querySelectorAll<HTMLElement>("[data-drop-group]");
    expect([...heads].map((h) => h.dataset.dropGroup)).toEqual(["a", "b"]);
    expect(heads[1]).toHaveClass("mica-list-group-head");
  });

  it("still opens a row with a click", async () => {
    const onopen = vi.fn();
    render(ListDragHarness, { props: { onopen } });
    await userEvent.setup().click(screen.getByText("Row a2"));
    expect(onopen).toHaveBeenCalledWith("a2");
  });

  it("passes attributes to its root", () => {
    render(ListDragHarness);
    expect(document.querySelector(".mica-list-drag")).toHaveAttribute(
      "data-test",
      "list",
    );
  });
});
