import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import DayStrip, { type DayMark } from "./DayStrip.svelte";

const marks = (date: string): DayMark[] =>
  date === "2026-12-07"
    ? [
        { color: "teal", done: true },
        { color: "purple", done: false },
      ]
    : [];

describe("DayStrip", () => {
  it("is a radio group of the week, today chosen, later days off", () => {
    render(DayStrip, {
      props: { label: "Day", today: "2026-12-07", marks },
    });
    const group = screen.getByRole("radiogroup", { name: "Day" });
    const days = screen.getAllByRole("radio");
    expect(days).toHaveLength(7);
    expect(group).toBeTruthy();
    const today = screen.getByRole("radio", {
      name: "Today, Mon, Dec 7, 1 of 2 done",
    });
    expect(today).toHaveAttribute("aria-checked", "true");
    expect(today).toHaveAttribute("tabindex", "0");
    expect(days[1]).toBeDisabled();
    expect(today.querySelectorAll("circle")).toHaveLength(2);
    expect(today.querySelectorAll("circle.done")).toHaveLength(1);
  });

  it("picks a day on click and moves with the arrow keys", async () => {
    const onchange = vi.fn();
    render(DayStrip, {
      props: {
        label: "Day",
        today: "2026-12-10",
        value: "2026-12-09",
        onchange,
      },
    });
    await fireEvent.click(screen.getByRole("radio", { name: /Dec 8/ }));
    expect(onchange).toHaveBeenLastCalledWith("2026-12-08");
    await fireEvent.keyDown(screen.getByRole("radio", { name: /Dec 8/ }), {
      key: "ArrowLeft",
    });
    expect(onchange).toHaveBeenLastCalledWith("2026-12-07");
  });

  it("steps back through weeks, not past today's", async () => {
    render(DayStrip, { props: { label: "Day", today: "2026-12-07" } });
    expect(screen.getByRole("button", { name: "Next week" })).toBeDisabled();
    await fireEvent.click(
      screen.getByRole("button", { name: "Previous week" }),
    );
    expect(screen.getAllByRole("radio")[0]).toHaveAccessibleName(/Nov 30/);
    expect(screen.getByRole("button", { name: "Next week" })).toBeEnabled();
  });

  it("starts weeks on Sunday when asked", () => {
    render(DayStrip, {
      props: { label: "Day", today: "2026-12-07", weekStart: 0 },
    });
    expect(screen.getAllByRole("radio")[0]).toHaveAccessibleName(/Dec 6/);
  });
});
