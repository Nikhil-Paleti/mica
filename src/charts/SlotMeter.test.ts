import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import SlotMeter from "./SlotMeter.svelte";

describe("SlotMeter", () => {
  it("is a named meter with a bar per slot and the count beside it", () => {
    const { container } = render(SlotMeter, {
      props: { value: 3, max: 4, label: "Active interests", color: "blue" },
    });
    const meter = screen.getByRole("meter", { name: "Active interests" });
    expect(meter).toHaveAttribute("aria-valuenow", "3");
    expect(meter).toHaveAttribute("aria-valuemax", "4");
    expect(meter).toHaveAttribute("aria-valuetext", "3 of 4");
    expect(meter.style.getPropertyValue("--slot")).toBe(
      "var(--mica-label-blue)",
    );
    const bars = [...container.querySelectorAll("i")];
    expect(bars).toHaveLength(4);
    expect(bars.filter((bar) => bar.classList.contains("taken"))).toHaveLength(
      3,
    );
    expect(meter).toHaveTextContent("3 of 4");
  });

  it("draws slots past the cap in danger", () => {
    const { container } = render(SlotMeter, {
      props: { value: 5, max: 4, label: "Seats" },
    });
    const meter = screen.getByRole("meter");
    expect(meter).toHaveClass("over");
    expect(container.querySelectorAll("i")).toHaveLength(5);
    expect(container.querySelectorAll("i.extra")).toHaveLength(1);
  });

  it("can hide the count and word it its own way", () => {
    render(SlotMeter, {
      props: {
        value: 2,
        max: 3,
        label: "In progress",
        count: false,
        format: (v: number, m: number) => `${v} of ${m} in progress`,
      },
    });
    const meter = screen.getByRole("meter");
    expect(meter).toHaveAttribute("aria-valuetext", "2 of 3 in progress");
    expect(meter.querySelector(".mica-slot-meter-count")).toBeNull();
  });
});
