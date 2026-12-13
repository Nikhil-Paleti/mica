import { render, screen } from "@testing-library/svelte";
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
    const img = screen.getByRole("img", {
      name: "Hours, last 4 weeks: 2h, 4h, 0h, 8h",
    });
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
    const img = screen.getByRole("img");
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
    const img = screen.getByRole("img", {
      name: "Hours, limit 40h: 20h, 50h over, 30h",
    });
    const bars = [...img.querySelectorAll("i")];
    expect(bars.map((bar) => bar.classList.contains("over"))).toEqual([
      false,
      true,
      false,
    ]);
    expect((img.querySelector(".limit") as HTMLElement).style.bottom).toBe(
      "80%",
    );
  });

  it("keeps the scale at the limit when every bar is under it", () => {
    render(Sparkbars, {
      props: { values: [10, 20], label: "Hours", limit: 40 },
    });
    const bars = [...screen.getByRole("img").querySelectorAll("i")];
    expect(bars.map((bar) => bar.style.height)).toEqual(["25%", "50%"]);
    expect(bars.some((bar) => bar.classList.contains("over"))).toBe(false);
  });
});
