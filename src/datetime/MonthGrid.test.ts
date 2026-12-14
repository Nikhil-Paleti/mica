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
});
