import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import EstimateBar from "./EstimateBar.svelte";
import ProgressBar from "./ProgressBar.svelte";
import ProgressCount from "./ProgressCount.svelte";

// Every bar on a scale speaks value, max, planned and limit; the old names
// still work until 0.14.

const widths = (container: HTMLElement) =>
  [...container.querySelectorAll<HTMLElement>(".mica-meter-track i")].map((i) =>
    parseFloat(i.style.width),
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
    expect(widths(container)).toEqual([25]);
  });

  it("prefers value and max over done and total", () => {
    render(ProgressCount, {
      props: { value: 2, max: 4, done: 1, total: 9, label: "Sub-tasks" },
    });
    expect(screen.getByText("2/4")).toBeTruthy();
  });
});

describe("EstimateBar", () => {
  it("takes limit, and prefers it over estimate", () => {
    render(EstimateBar, {
      props: { value: 30, limit: 60, estimate: 999, label: "Time" },
    });
    const meter = screen.getByRole("meter", { name: "Time" });
    expect(meter).toHaveAttribute("aria-valuemax", "60");
    expect(meter).toHaveAttribute("aria-valuetext", "30 spent of 60 estimated");
  });
});

describe("ProgressBar", () => {
  it("draws its share on the shared meter, cut off at max", () => {
    const { container } = render(ProgressBar, {
      props: { value: 14, max: 10, label: "Project" },
    });
    expect(widths(container)).toEqual([100]);
    expect(container.querySelector(".limit")).toBeNull();
  });
});
