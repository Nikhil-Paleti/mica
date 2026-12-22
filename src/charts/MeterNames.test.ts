import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import EstimateBar from "./EstimateBar.svelte";
import ProgressBar from "./ProgressBar.svelte";
import ProgressCount from "./ProgressCount.svelte";

// Every bar on a scale speaks value, max, planned and limit.

const shares = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>(".mica-progress-bar")].map(
    (bar) => parseFloat(bar.style.getPropertyValue("--share")),
  );

describe("ProgressCount", () => {
  it("takes value and max", () => {
    const { container } = render(ProgressCount, {
      props: { value: 1, max: 4, label: "Sub-tasks" },
    });
    const bar = screen.getByRole("progressbar", { name: "Sub-tasks" });
    expect(bar).toHaveAttribute("aria-valuenow", "1");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(screen.getByText("1/4")).toBeTruthy();
    expect(shares(container)).toEqual([0.25]);
  });
});

describe("EstimateBar", () => {
  it("takes limit", () => {
    render(EstimateBar, {
      props: { value: 30, limit: 60, label: "Time" },
    });
    const meter = screen.getByRole("meter", { name: "Time" });
    expect(meter).toHaveAttribute("aria-valuemax", "60");
    expect(meter).toHaveAttribute("aria-valuetext", "30 spent of 60 estimated");
  });
});

describe("ProgressBar", () => {
  it("draws its share, cut off at max", () => {
    const { container } = render(ProgressBar, {
      props: { value: 14, max: 10, label: "Project" },
    });
    expect(shares(container)).toEqual([1]);
  });
});
