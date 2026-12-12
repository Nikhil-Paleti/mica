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
});
