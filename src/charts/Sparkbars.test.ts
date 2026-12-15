import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Sparkbars from "./Sparkbars.svelte";

describe("Sparkbars", () => {
  it("is one image that reads its values, tallest bar full", () => {
    render(Sparkbars, {
      props: {
        values: [2, 4, 0, 8],
        label: "Hours, last 4 weeks",
        color: "blue",
        format: (v: number) => `${v}h`,
      },
    });
    const table = screen.getByRole("table", {
      name: "Hours, last 4 weeks: 2h, 4h, 0h, 8h",
    });
    const img = table.parentElement!;
    const bars = [...img.querySelectorAll("i")];
    expect(bars.map((bar) => bar.style.height)).toEqual([
      "25%",
      "50%",
      "0%",
      "100%",
    ]);
    expect(bars.map((bar) => bar.classList.contains("marked"))).toEqual([
      false,
      false,
      false,
      true,
    ]);
    expect(img.style.getPropertyValue("--bar")).toBe("var(--mica-label-blue)");
  });

  it("marks another bar, tints the rest and keeps all-zero bars flat", () => {
    render(Sparkbars, {
      props: { values: [0, 0, 0], label: "Visits", highlight: 1, tone: "tint" },
    });
    const img = screen.getByRole("table").parentElement!;
    expect(img).toHaveClass("tint");
    const bars = [...img.querySelectorAll("i")];
    expect(bars[1]).toHaveClass("marked");
    expect(bars.every((bar) => bar.style.height === "0%")).toBe(true);
  });

  it("scales to a limit, draws bars over it in danger and says so", () => {
    render(Sparkbars, {
      props: {
        values: [20, 50, 30],
        label: "Hours",
        limit: 40,
        format: (v: number) => `${v}h`,
      },
    });
    const img = screen.getByRole("table", {
      name: "Hours, limit 40h: 20h, 50h over, 30h",
    }).parentElement!;
    const bars = [...img.querySelectorAll("i")];
    expect(bars.map((bar) => bar.classList.contains("over"))).toEqual([
      false,
      true,
      false,
    ]);
    expect(
      (img.querySelector(".mica-sparkbars-limit") as HTMLElement).style.bottom,
    ).toBe("80%");
  });

  it("keeps the scale at the limit when every bar is under it", () => {
    render(Sparkbars, {
      props: { values: [10, 20], label: "Hours", limit: 40 },
    });
    const bars = [
      ...screen.getByRole("table").parentElement!.querySelectorAll("i"),
    ];
    expect(bars.map((bar) => bar.style.height)).toEqual(["25%", "50%"]);
    expect(bars.some((bar) => bar.classList.contains("over"))).toBe(false);
  });

  it("gives screen readers a table of named values, the bars hidden", () => {
    render(Sparkbars, {
      props: {
        values: [3, 9],
        label: "Hours",
        names: ["Week 1", "Week 2"],
        limit: 5,
      },
    });
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(
      rows.map((row) => row.textContent?.replace(/\s+/g, " ").trim()),
    ).toEqual(["Bar Value", "Week 1 3", "Week 2 9 over"]);
    expect(within(table).getAllByRole("rowheader")[0]).toHaveTextContent(
      "Week 1",
    );
    expect(table).toHaveClass("mica-visually-hidden");
    for (const bar of table.parentElement!.querySelectorAll("i"))
      expect(bar).toHaveAttribute("aria-hidden", "true");
  });
});
