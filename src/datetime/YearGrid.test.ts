import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import YearGrid from "./YearGrid.svelte";
import type { DayLevel } from "./day-grid.svelte";

const log: Record<string, DayLevel> = {
  "2026-12-07": 1,
  "2026-12-06": 0.5,
  "2026-12-05": "rest",
};
const day = (date: string) => log[date] ?? 0;

describe("YearGrid", () => {
  it("draws 53 weeks ending today, with nothing after today", () => {
    // Dec 7 2026 is a Monday, so its week column holds one day.
    const { container } = render(YearGrid, {
      props: { label: "Reading", day, today: "2026-12-07", locale: "en-US" },
    });
    expect(container.querySelectorAll(".mica-year-grid-column")).toHaveLength(
      53,
    );
    expect(
      container.querySelectorAll(".mica-year-grid-cell.blank"),
    ).toHaveLength(6);
    expect(
      container.querySelectorAll(".mica-year-grid-cell.today"),
    ).toHaveLength(1);
    expect(
      screen.getByRole("img", { name: "Mon, Dec 7, 2026: full" }),
    ).toHaveClass("done", "today");
    expect(
      screen.getByRole("img", { name: "Sun, Dec 6, 2026: 50%" }),
    ).toHaveClass("some");
    expect(screen.getByText("Jan")).toBeTruthy();
  });

  it("starts weeks on Sunday when asked", () => {
    const { container } = render(YearGrid, {
      props: { label: "Reading", day, today: "2026-12-07", weekStart: 0 },
    });
    // Sunday Dec 6 and Monday Dec 7 sit in the last column.
    expect(
      container.querySelectorAll(".mica-year-grid-cell.blank"),
    ).toHaveLength(5);
  });

  it("moves between days with arrows and selects with Enter", async () => {
    const onselect = vi.fn();
    render(YearGrid, {
      props: {
        label: "Reading",
        day,
        today: "2026-12-07",
        onselect,
        describeDay: ({ date }: { date: string }) => date,
      },
    });
    const today = screen.getByRole("button", { name: "2026-12-07" });
    expect(today).toHaveAttribute("tabindex", "0");
    const user = userEvent.setup();
    await user.click(today);
    expect(onselect).toHaveBeenLastCalledWith("2026-12-07", expect.anything());
    await user.keyboard("{ArrowLeft}");
    await vi.waitFor(() =>
      expect(screen.getByRole("button", { name: "2026-11-30" })).toHaveFocus(),
    );
    await user.keyboard("{ArrowUp}{Enter}");
    expect(onselect).toHaveBeenLastCalledWith("2026-11-29", expect.anything());
    // Right from the last week stops at today rather than going past it.
    await user.keyboard("{ArrowRight}{ArrowRight}");
    await vi.waitFor(() => expect(today).toHaveFocus());
  });
});
