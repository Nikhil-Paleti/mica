import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import WeekdayBars from "./WeekdayBars.svelte";

// Sunday first, as Date.getDay().
const values = [null, 0.86, 0.5, 1, 0.25, 0, 0.123];

describe("WeekdayBars", () => {
  it("draws a bar a day from Monday, named with its value", () => {
    render(WeekdayBars, {
      props: { label: "Reading by weekday", values, color: "blue" },
    });
    const group = screen.getByRole("group", { name: "Reading by weekday" });
    const days = [...group.querySelectorAll(".day")];
    expect(days.map((day) => day.getAttribute("aria-label"))).toEqual([
      "Monday: 86%",
      "Tuesday: 50%",
      "Wednesday: 100%",
      "Thursday: 25%",
      "Friday: 0%",
      "Saturday: 12%",
      "Sunday: nothing due",
    ]);
    const fills = days.map(
      (day) => (day.querySelector(".fill") as HTMLElement).style.height,
    );
    expect(fills).toEqual(["86%", "50%", "100%", "25%", "0%", "12.3%", "0%"]);
    expect(days.map((day) => day.querySelector(".name")!.textContent)).toEqual([
      "Mon",
      "Tue",
      "Wed",
      "Thu",
      "Fri",
      "Sat",
      "Sun",
    ]);
  });

  it("starts on Sunday and writes values its own way", () => {
    render(WeekdayBars, {
      props: {
        label: "Gym",
        values: [1, 2, 3, 4, 5, 6, 7].map((n) => n / 10),
        weekStart: 0,
        format: (value: number) => `${value * 10} of 10`,
      },
    });
    const first = screen.getAllByRole("img")[0]!;
    expect(first).toHaveAttribute("aria-label", "Sunday: 1 of 10");
  });
});
