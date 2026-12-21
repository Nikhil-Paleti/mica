import { fireEvent, render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Component } from "svelte";
import TimeGridComponent, { type TimeGridSlot } from "./TimeGrid.svelte";

// A generic component: the tests pass loose props.
const TimeGrid = TimeGridComponent as unknown as Component<
  Record<string, unknown>
>;

type Item = TimeGridSlot & { id: string; title: string };
const items: Item[] = [
  { id: "a", title: "Review", date: "2026-12-07", start: "09:00", minutes: 60 },
  { id: "b", title: "Call", date: "2026-12-07", start: "09:30", minutes: 30 },
  { id: "c", title: "Run", date: "2026-12-08", start: "07:00" },
  { id: "d", title: "Release", date: "2026-12-08" },
  { id: "e", title: "Elsewhere", date: "2026-12-20", start: "09:00" },
];
const base = {
  label: "Calendar",
  dates: ["2026-12-07", "2026-12-08"],
  items,
  id: (item: Item) => item.id,
  place: (item: Item) => item,
  title: (item: Item) => item.title,
  today: "2026-12-07",
  now: new Date(2026, 11, 7, 12, 0),
};
const box = (c: HTMLElement, id: string) =>
  c.querySelector<HTMLElement>(`[data-item="${id}"]`)!;

describe("TimeGrid", () => {
  it("draws a column per day with its timed items, side by side where they overlap", () => {
    const { container } = render(TimeGrid, { props: base });
    expect(screen.getByRole("group", { name: "Calendar" })).toBeTruthy();
    const columns = container.querySelectorAll(".mica-time-grid-column");
    expect(columns).toHaveLength(2);
    const a = box(container, "a");
    const b = box(container, "b");
    expect(columns[0]!.contains(a)).toBe(true);
    expect(a.style.getPropertyValue("--top")).toBe("9");
    expect(a.style.getPropertyValue("--length")).toBe("1");
    expect(a.style.getPropertyValue("--columns")).toBe("2");
    expect(b.style.getPropertyValue("--column")).toBe("1");
    expect(box(container, "c").style.getPropertyValue("--length")).toBe("0.5");
    expect(box(container, "e")).toBeNull();
  });

  it("puts items with no start in the all-day lane", () => {
    const { container } = render(TimeGrid, { props: base });
    const lane = container.querySelector(
      '.mica-time-grid-all-day[data-date="2026-12-08"]',
    )!;
    expect(within(lane as HTMLElement).getByText("Release")).toBeTruthy();
    expect(screen.getByText("All day")).toBeTruthy();
  });

  it("leaves the all-day lane out when nothing is all day", () => {
    render(TimeGrid, { props: { ...base, items: items.slice(0, 2) } });
    expect(screen.queryByText("All day")).toBeNull();
  });

  it("writes the hours and draws the now line in today's column", () => {
    const { container } = render(TimeGrid, {
      props: { ...base, startHour: 8, endHour: 18 },
    });
    expect(screen.getByText("9 AM")).toBeTruthy();
    const now = container.querySelector<HTMLElement>(".mica-time-grid-now")!;
    expect(now.style.getPropertyValue("--at")).toBe("4");
    expect(now.closest("[data-date]")).toHaveAttribute(
      "data-date",
      "2026-12-07",
    );
    // Hours start at 8: 9:00 is an hour down, and the 7:00 run is out of view.
    expect(box(container, "a").style.getPropertyValue("--top")).toBe("1");
    expect(box(container, "c")).toBeNull();
  });

  it("names today's header and writes a 24-hour axis", () => {
    render(TimeGrid, { props: { ...base, hourCycle: 24 } });
    expect(
      screen.getByRole("group", { name: "Today, Mon, Dec 7" }),
    ).toBeTruthy();
    expect(screen.getByText("09")).toBeTruthy();
  });

  it("opens items by click and Enter when onopen is given", async () => {
    const onopen = vi.fn();
    render(TimeGrid, { props: { ...base, onopen } });
    const user = userEvent.setup();
    const review = screen.getByRole("button", { name: /Review/ });
    await user.click(review);
    expect(onopen).toHaveBeenLastCalledWith(items[0]);
    screen.getByRole("button", { name: /Call/ }).focus();
    await user.keyboard("{Enter}");
    expect(onopen).toHaveBeenLastCalledWith(items[1]);
  });

  it("has no buttons without onopen", () => {
    render(TimeGrid, { props: base });
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("TimeGrid moving and resizing", () => {
  it("moves an item with Shift and the arrows, and says where", async () => {
    const onmove = vi.fn();
    render(TimeGrid, { props: { ...base, onmove } });
    const user = userEvent.setup();
    const review = screen.getByRole("button", { name: /Review/ });
    expect(review).toHaveAccessibleDescription(
      /Hold Shift and use the arrow keys/,
    );
    review.focus();
    await user.keyboard("{Shift>}{ArrowDown}{/Shift}");
    expect(onmove).toHaveBeenLastCalledWith(items[0], {
      date: "2026-12-07",
      start: "09:15",
    });
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(onmove).toHaveBeenLastCalledWith(items[0], {
      date: "2026-12-08",
      start: "09:00",
    });
    expect(screen.getByText(/Moved to Tue, Dec 8, 9:00/)).toBeTruthy();
  });

  it("moves with Shift held as one change, called when Shift is let go", async () => {
    const onmove = vi.fn();
    const { container } = render(TimeGrid, { props: { ...base, onmove } });
    const user = userEvent.setup();
    screen.getByRole("button", { name: /Review/ }).focus();
    await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{ArrowRight}");
    // A preview shows where it goes; the app hears nothing yet.
    expect(onmove).not.toHaveBeenCalled();
    const ghost = container.querySelector<HTMLElement>(
      ".mica-time-grid-ghost",
    )!;
    expect(ghost.closest("[data-date]")).toHaveAttribute(
      "data-date",
      "2026-12-08",
    );
    expect(ghost.style.getPropertyValue("--top")).toBe("9.5");
    expect(box(container, "a")).toHaveClass("dragging");
    expect(screen.getByText(/Moved to Tue, Dec 8, 9:30/)).toBeTruthy();
    await user.keyboard("{/Shift}");
    expect(onmove).toHaveBeenCalledTimes(1);
    expect(onmove).toHaveBeenCalledWith(items[0], {
      date: "2026-12-08",
      start: "09:30",
    });
    expect(container.querySelector(".mica-time-grid-ghost")).toBeNull();
  });

  it("ends a keyboard move when focus leaves, and drops it on Escape", async () => {
    const onmove = vi.fn();
    render(TimeGrid, { props: { ...base, onmove } });
    const user = userEvent.setup();
    const review = screen.getByRole("button", { name: /Review/ });
    review.focus();
    await user.keyboard("{Shift>}{ArrowDown}{Escape}{/Shift}");
    expect(onmove).not.toHaveBeenCalled();
    review.focus();
    await user.keyboard("{Shift>}{ArrowUp}");
    review.blur();
    expect(onmove).toHaveBeenCalledTimes(1);
    expect(onmove).toHaveBeenCalledWith(items[0], {
      date: "2026-12-07",
      start: "08:45",
    });
    await user.keyboard("{/Shift}");
    expect(onmove).toHaveBeenCalledTimes(1);
  });

  it("changes an item's length with Alt, Shift and Up or Down", async () => {
    const onresize = vi.fn();
    render(TimeGrid, { props: { ...base, onresize, step: 30 } });
    const user = userEvent.setup();
    screen.getByRole("button", { name: /Review/ }).focus();
    await user.keyboard("{Alt>}{Shift>}{ArrowDown}{/Shift}{/Alt}");
    expect(onresize).toHaveBeenLastCalledWith(items[0], 90);
    await user.keyboard("{Alt>}{Shift>}{ArrowUp}{/Shift}{/Alt}");
    expect(onresize).toHaveBeenLastCalledWith(items[0], 30);
    onresize.mockClear();
    await user.keyboard("{Alt>}{Shift>}{ArrowDown}{ArrowDown}");
    expect(onresize).not.toHaveBeenCalled();
    await user.keyboard("{/Shift}{/Alt}");
    expect(onresize).toHaveBeenCalledTimes(1);
    expect(onresize).toHaveBeenCalledWith(items[0], 120);
  });

  it("draws a resize edge only with onresize", () => {
    const { container, rerender } = render(TimeGrid, {
      props: { ...base, onmove: () => {} },
    });
    expect(container.querySelector(".mica-time-grid-resize")).toBeNull();
    rerender({ onresize: () => {} });
    expect(container.querySelector(".mica-time-grid-resize")).toBeTruthy();
  });
});

describe("TimeGrid as a drop target", () => {
  it("takes a drop in the all-day lane as a day alone", async () => {
    const ondropslot = vi.fn();
    const { container } = render(TimeGrid, {
      props: { ...base, items: [], ondropslot },
    });
    const lane = container.querySelector<HTMLElement>(
      '.mica-time-grid-all-day[data-date="2026-12-08"]',
    )!;
    await fireEvent.dragOver(lane);
    expect(lane).toHaveClass("drop-over");
    await fireEvent.drop(lane);
    expect(ondropslot).toHaveBeenCalledWith(
      { date: "2026-12-08" },
      expect.anything(),
    );
  });

  it("turns away drags canDrop refuses", async () => {
    const ondropslot = vi.fn();
    const { container } = render(TimeGrid, {
      props: { ...base, ondropslot, canDrop: () => false },
    });
    const lane = container.querySelector<HTMLElement>(
      ".mica-time-grid-all-day",
    )!;
    await fireEvent.dragOver(lane);
    await fireEvent.drop(lane);
    expect(ondropslot).not.toHaveBeenCalled();
  });
});
