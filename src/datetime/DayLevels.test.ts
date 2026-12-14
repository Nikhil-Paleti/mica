import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import HistoryStrip from "./HistoryStrip.svelte";
import MonthGrid from "./MonthGrid.svelte";
import YearGrid from "./YearGrid.svelte";
import type { DayLevel } from "./day-grid.svelte";

const today = "2026-12-08"; // a Tuesday

// Levels a day can take, from the 1st of December on.
function level(date: string): DayLevel {
  const n = Number(date.slice(8));
  if (n === 1) return 0.25;
  if (n === 2) return "rest";
  if (n === 3) return null;
  if (n === 4) return 1;
  return 0;
}

describe("day levels", () => {
  it("draws a level's fill and names it in neutral words", () => {
    render(HistoryStrip, {
      props: { label: "Practice", day: level, today, weeks: 2 },
    });
    const quarter = screen.getByRole("img", { name: "Tue, Dec 1: 25%" });
    expect(quarter).toHaveClass("some");
    expect(quarter.style.getPropertyValue("--level")).toBe("0.25");
    expect(screen.getByRole("img", { name: "Wed, Dec 2: rest" })).toHaveClass(
      "skipped",
    );
    expect(
      screen.getByRole("img", { name: "Thu, Dec 3: not counted" }),
    ).toHaveClass("off");
    expect(screen.getByRole("img", { name: "Fri, Dec 4: full" })).toHaveClass(
      "done",
    );
    expect(screen.getByRole("img", { name: "Today, Tue, Dec 8: nothing" }));
  });

  it("names days with describeDay, given the date, level and today", () => {
    const describeDay = vi.fn(
      (day: { date: string; level: DayLevel; today: boolean }) =>
        `${day.date} ${day.level} ${day.today ? "today" : ""}`.trim(),
    );
    render(MonthGrid, {
      props: {
        label: "Practice",
        day: level,
        today,
        month: today,
        describeDay,
      },
    });
    expect(screen.getByRole("img", { name: "2026-12-01 0.25" }));
    expect(screen.getByRole("img", { name: "2026-12-02 rest" }));
    expect(screen.getByRole("img", { name: "2026-12-08 0 today" }));
  });

  it("still calls an old describe with the old words", () => {
    render(YearGrid, {
      props: {
        label: "Practice",
        day: level,
        today,
        weeks: 2,
        describe: (date: string, state: string) => `${date} ${state}`,
      },
    });
    expect(screen.getByRole("img", { name: "2026-12-01 some" }));
    expect(screen.getByRole("img", { name: "2026-12-02 skipped" }));
    expect(screen.getByRole("img", { name: "2026-12-03 off" }));
    expect(screen.getByRole("img", { name: "2026-12-04 done" }));
  });

  it("keeps the old words' fills and spoken text", () => {
    render(YearGrid, {
      props: { label: "Reading", day: () => "some", today, weeks: 1 },
    });
    const cell = screen.getByRole("img", {
      name: "Tue, Dec 8, 2026: partly done",
    });
    expect(cell).toHaveClass("some");
    expect(cell.style.getPropertyValue("--level")).toBe("0.5");
  });

  it("starts weeks on any day", async () => {
    // Weeks from Thursday: the strip's first week starts on Thu, Dec 3.
    const onselect = vi.fn();
    render(HistoryStrip, {
      props: {
        label: "Practice",
        day: level,
        today,
        weeks: 1,
        weekStart: 4,
        onselect,
      },
    });
    const days = screen.getAllByRole("button");
    expect(days[0]).toHaveAccessibleName("Thu, Dec 3: not counted");
    expect(days).toHaveLength(6);
    await fireEvent.keyDown(days.at(-1)!, { key: "Home" });
    await vi.waitFor(() => expect(days[0]).toHaveFocus());
  });

  it("lays a month out from any week start", () => {
    const { container } = render(MonthGrid, {
      props: {
        label: "Practice",
        day: level,
        today,
        month: today,
        weekStart: 3,
      },
    });
    // December 2026 starts on a Tuesday: six blanks before it from Wednesday.
    const cells = [...container.querySelectorAll(".cells > .cell")];
    expect(cells.findIndex((cell) => !cell.classList.contains("blank"))).toBe(
      6,
    );
  });
});
