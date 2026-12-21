import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import MonthGrid from "./MonthGrid.svelte";
import type { DayLevel } from "./day-grid.svelte";

const day = (date: string): DayLevel =>
  date === "2026-12-01" ? 1 : date === "2026-12-02" ? "rest" : 0;

describe("MonthGrid", () => {
  it("names each day with how it went and fades days after today", () => {
    render(MonthGrid, {
      props: { label: "Reading", day, today: "2026-12-07", color: "teal" },
    });
    expect(screen.getByText("December 2026")).toBeTruthy();
    expect(screen.getByRole("group", { name: "Reading, December 2026" }));
    expect(screen.getByRole("img", { name: "Tue, Dec 1: full" })).toHaveClass(
      "done",
    );
    expect(screen.getByRole("img", { name: "Wed, Dec 2: rest" }));
    expect(
      screen.getByRole("img", { name: "Today, Mon, Dec 7: nothing" }),
    ).toHaveClass("today");
    expect(screen.getByRole("img", { name: "Tue, Dec 8" })).toHaveClass(
      "future",
    );
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
  });

  it("presses days and moves between them with the arrow keys", async () => {
    const onselect = vi.fn();
    render(MonthGrid, {
      props: { label: "Reading", day, today: "2026-12-07", onselect },
    });
    const today = screen.getByRole("button", { name: /Dec 7\b/ });
    expect(today).toHaveAttribute("tabindex", "0");
    await fireEvent.click(screen.getByRole("button", { name: /Dec 3\b/ }));
    expect(onselect).toHaveBeenCalledWith("2026-12-03");
    expect(screen.getByRole("button", { name: /Dec 8\b/ })).toBeDisabled();
    await fireEvent.keyDown(today, { key: "ArrowUp" });
    await new Promise((r) => setTimeout(r));
    expect(document.activeElement).toHaveAccessibleName(/Dec 1:/);
  });

  it("steps back a month", async () => {
    render(MonthGrid, {
      props: { label: "Reading", day, today: "2026-12-07" },
    });
    await fireEvent.click(
      screen.getByRole("button", { name: "Previous month" }),
    );
    expect(screen.getByText("November 2026")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next month" })).toBeEnabled();
  });

  describe("a second action", () => {
    const props = (onselect = vi.fn(), onalternate = vi.fn()) => ({
      label: "Reading",
      day,
      today: "2026-12-07",
      onselect,
      onalternate,
      alternateLabel: "Skip",
    });
    const dayButton = () =>
      screen.getByRole("button", { name: "Thu, Dec 3: nothing" });

    it("runs on Alt-click, and a plain click selects", async () => {
      const onselect = vi.fn();
      const onalternate = vi.fn();
      render(MonthGrid, { props: props(onselect, onalternate) });
      await fireEvent.click(dayButton(), { altKey: true });
      expect(onalternate).toHaveBeenCalledWith("2026-12-03");
      expect(onselect).not.toHaveBeenCalled();
      await fireEvent.click(dayButton());
      expect(onselect).toHaveBeenCalledWith("2026-12-03");
      expect(onalternate).toHaveBeenCalledTimes(1);
    });

    it("runs on Alt+Enter and says so to screen readers", async () => {
      const onalternate = vi.fn();
      render(MonthGrid, { props: props(vi.fn(), onalternate) });
      expect(dayButton()).toHaveAttribute("aria-keyshortcuts", "Alt+Enter");
      expect(dayButton()).toHaveAccessibleDescription("Alt-click: Skip");
      await fireEvent.keyDown(dayButton(), { key: "Enter", altKey: true });
      expect(onalternate).toHaveBeenCalledWith("2026-12-03");
    });

    it("runs on a long press on a touch screen, without a select after", async () => {
      vi.useFakeTimers();
      const onselect = vi.fn();
      const onalternate = vi.fn();
      render(MonthGrid, { props: props(onselect, onalternate) });
      await fireEvent.pointerDown(dayButton(), { pointerType: "touch" });
      vi.advanceTimersByTime(500);
      expect(onalternate).toHaveBeenCalledWith("2026-12-03");
      await fireEvent.pointerUp(dayButton(), { pointerType: "touch" });
      await fireEvent.click(dayButton());
      expect(onselect).not.toHaveBeenCalled();
      // A short tap selects.
      await fireEvent.pointerDown(dayButton(), { pointerType: "touch" });
      vi.advanceTimersByTime(200);
      await fireEvent.pointerUp(dayButton(), { pointerType: "touch" });
      await fireEvent.click(dayButton());
      expect(onselect).toHaveBeenCalledWith("2026-12-03");
      expect(onalternate).toHaveBeenCalledTimes(1);
      vi.useRealTimers();
    });

    it("makes the days buttons on its own", () => {
      render(MonthGrid, {
        props: {
          label: "Reading",
          day,
          today: "2026-12-07",
          onalternate: vi.fn(),
        },
      });
      expect(dayButton()).toBeTruthy();
    });
  });

  describe("with items", () => {
    const items = (date: string) =>
      date === "2026-12-03"
        ? ["Review", "Write", "Call", "Pay"].map((title) => ({
            id: title,
            title,
            color: title === "Review" ? "red" : undefined,
          }))
        : date === "2026-12-04"
          ? [{ id: "x", title: "Lunch" }]
          : [];

    it("draws a day's chips, ending a full day in how many more", async () => {
      const onopen = vi.fn();
      const onselect = vi.fn();
      const { container } = render(MonthGrid, {
        props: {
          label: "Calendar",
          today: "2026-12-07",
          max: "",
          items,
          onopen,
          onselect,
        },
      });
      expect(container.querySelector(".mica-month-grid")).toHaveClass("boxes");
      const chips = screen.getAllByRole("button", {
        name: /^(Review|Write|Call|Pay|Lunch)$/,
      });
      expect(chips.map((c) => c.textContent?.trim())).toEqual([
        "Review",
        "Write",
        "Lunch",
      ]);
      expect(chips[0]).toHaveClass("bar");
      await fireEvent.click(chips[1]!);
      expect(onopen).toHaveBeenCalledWith(
        { id: "Write", title: "Write" },
        "2026-12-03",
      );
      const more = screen.getByRole("button", { name: "2 more" });
      expect(more.textContent?.trim()).toBe("+2");
      await fireEvent.click(more);
      expect(onselect).toHaveBeenCalledWith("2026-12-03");
      expect(screen.getByRole("button", { name: "Today, Mon, Dec 7" }));
    });

    it("picks a day on a press in its box, and calls onmore for more", async () => {
      const onselect = vi.fn();
      const onmore = vi.fn();
      const { container } = render(MonthGrid, {
        props: {
          label: "Calendar",
          today: "2026-12-07",
          max: "",
          items,
          maxItems: 2,
          onselect,
          onmore,
        },
      });
      const box = container
        .querySelector('[data-date="2026-12-04"]')!
        .closest(".mica-month-grid-day")!;
      await fireEvent.click(box);
      expect(onselect).toHaveBeenCalledWith("2026-12-04");
      expect(screen.getByText("Lunch").tagName).toBe("SPAN");
      await fireEvent.click(screen.getByRole("button", { name: "3 more" }));
      expect(onmore).toHaveBeenCalledWith("2026-12-03");
    });

    it("puts only the focused day's chips in the tab order", () => {
      render(MonthGrid, {
        props: {
          label: "Calendar",
          today: "2026-12-04",
          max: "",
          items,
          onopen: () => {},
          onselect: () => {},
        },
      });
      expect(screen.getByRole("button", { name: "Lunch" })).toHaveAttribute(
        "tabindex",
        "0",
      );
      expect(screen.getByRole("button", { name: "Review" })).toHaveAttribute(
        "tabindex",
        "-1",
      );
    });
  });
});
