import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import HistoryStrip from "./HistoryStrip.svelte";
import type { DayLevel } from "./day-grid.svelte";

// Tuesday, Dec 8 2026. Weeks start on Monday, so the last week is Dec 7-13.
const today = "2026-12-08";
const day = (date: string): DayLevel =>
  date === "2026-12-07"
    ? 1
    : date === "2026-12-06"
      ? null
      : date === "2026-12-05"
        ? 0.5
        : 0;

afterEach(() => vi.restoreAllMocks());

describe("HistoryStrip", () => {
  it("draws whole weeks ending in today's, days after today left blank", () => {
    render(HistoryStrip, {
      props: { label: "Reading", day, today, weeks: 2, color: "teal" },
    });
    const strip = screen.getByRole("group", { name: "Reading" });
    expect(strip.querySelectorAll(".mica-history-strip-week")).toHaveLength(2);
    expect(
      strip.querySelectorAll(".mica-history-strip-cell.blank"),
    ).toHaveLength(5);
    expect(screen.getByRole("img", { name: "Mon, Nov 30: nothing" }));
    expect(screen.getByRole("img", { name: "Mon, Dec 7: full" })).toHaveClass(
      "done",
    );
    expect(screen.getByRole("img", { name: "Sun, Dec 6: not counted" }));
    expect(screen.getByRole("img", { name: "Sat, Dec 5: 50%" }));
    expect(
      screen.getByRole("img", { name: "Today, Tue, Dec 8: nothing" }),
    ).toHaveClass("today");
  });

  it("fits as many weeks as its width allows", () => {
    // A week is 7 days of 10px with 2px between: 82px, then 6px to the next.
    const box = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains("mica-history-strip")
          ? new DOMRect(0, 0, 360, 16)
          : box.call(this);
      },
    );
    render(HistoryStrip, { props: { label: "Reading", day, today } });
    expect(document.querySelectorAll(".mica-history-strip-week")).toHaveLength(
      4,
    );
  });

  it("shows month names over the weeks a month starts in, for a header", () => {
    render(HistoryStrip, {
      props: { label: "Reading", day, today, weeks: 3, show: "months" },
    });
    const months = [
      ...document.querySelectorAll(".mica-history-strip-month"),
    ].map((month) => month.textContent);
    // Weeks of Nov 23, Nov 30 (holds Dec 1) and Dec 7.
    expect(months).toEqual(["Nov", "Dec", ""]);
    expect(screen.queryByRole("group")).toBeNull();
    expect(document.querySelector(".mica-history-strip-cell")).toBeNull();
  });

  it("presses days and moves between them with the arrow keys", async () => {
    const onselect = vi.fn();
    render(HistoryStrip, {
      props: { label: "Reading", day, today, weeks: 2, onselect },
    });
    const todayButton = screen.getByRole("button", {
      name: "Today, Tue, Dec 8: nothing",
    });
    expect(todayButton).toHaveAttribute("tabindex", "0");
    await fireEvent.click(todayButton);
    expect(onselect).toHaveBeenCalledWith(today, expect.anything());
    todayButton.focus();
    await fireEvent.keyDown(todayButton, { key: "ArrowLeft" });
    await new Promise((resolve) => setTimeout(resolve));
    expect(
      screen.getByRole("button", { name: "Mon, Dec 7: full" }),
    ).toHaveFocus();
    await fireEvent.keyDown(document.activeElement!, { key: "Home" });
    await new Promise((resolve) => setTimeout(resolve));
    expect(
      screen.getByRole("button", { name: "Mon, Nov 30: nothing" }),
    ).toHaveFocus();
  });
});
