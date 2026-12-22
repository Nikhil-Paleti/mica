import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import WeekdayBars from "./WeekdayBars.svelte";

// Sunday first, as Date.getDay().
const values = [null, 0.86, 0.5, 1, 0.25, 0, 0.123];

describe("WeekdayBars", () => {
  it("draws a bar a day from Monday, named with its value", () => {
    render(WeekdayBars, {
      props: { label: "Reading by weekday", values, color: "blue" },
    });
    const table = screen.getByRole("table", { name: "Reading by weekday" });
    const rows = within(table)
      .getAllByRole("row")
      .map((row) =>
        [...row.children].map((cell) => cell.textContent?.trim()).join(": "),
      );
    expect(rows).toEqual([
      "Day: Value",
      "Monday: 86%",
      "Tuesday: 50%",
      "Wednesday: 100%",
      "Thursday: 25%",
      "Friday: 0%",
      "Saturday: 12%",
      "Sunday: nothing due",
    ]);
    // A box around the table hides it: Firefox draws a hidden table's caption.
    const hidden = table.parentElement!;
    expect(hidden).toHaveClass("mica-visually-hidden");
    const group = hidden.parentElement!;
    const days = [...group.querySelectorAll(".mica-weekday-bars-day")];
    expect(
      days.every((day) => day.getAttribute("aria-hidden") === "true"),
    ).toBe(true);
    const fills = days.map(
      (day) =>
        (day.querySelector(".mica-weekday-bars-fill") as HTMLElement).style
          .height,
    );
    expect(fills).toEqual(["86%", "50%", "100%", "25%", "0%", "12.3%", "0%"]);
    expect(
      days.map(
        (day) => day.querySelector(".mica-weekday-bars-name")!.textContent,
      ),
    ).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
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
    const first = screen.getAllByRole("row")[1]!;
    expect(within(first).getByRole("rowheader")).toHaveTextContent("Sunday");
    expect(within(first).getByRole("cell")).toHaveTextContent("1 of 10");
  });
});
