import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import ProgressBar from "./ProgressBar.svelte";
import ProgressRing from "./ProgressRing.svelte";

describe("ProgressBar", () => {
  it("is a named progressbar, clamped to max", () => {
    render(ProgressBar, { props: { value: 14, max: 10, label: "Project" } });
    const bar = screen.getByRole("progressbar", { name: "Project" });
    expect(bar).toHaveAttribute("aria-valuenow", "10");
    expect(bar).toHaveAttribute("aria-valuemax", "10");
  });

  it("maps a hue name to its label token", () => {
    render(ProgressBar, { props: { value: 1, label: "x", color: "green" } });
    expect(
      screen.getByRole("progressbar").style.getPropertyValue("--fill"),
    ).toBe("var(--mica-label-green)");
  });
});

describe("ProgressRing", () => {
  it("is hidden decoration without a label", () => {
    const { container } = render(ProgressRing, { props: { value: 3 } });
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("fills its share of the circle", () => {
    const { container } = render(ProgressRing, {
      props: { value: 1, max: 4, label: "Checklist", size: 20, thickness: 2 },
    });
    expect(screen.getByRole("progressbar", { name: "Checklist" })).toBeTruthy();
    const done = container.querySelector(".done")!;
    const length = 2 * Math.PI * 9;
    const [on] = done.getAttribute("stroke-dasharray")!.split(" ").map(Number);
    expect(on).toBeCloseTo(length / 4);
  });

  it("shows nothing done when max is 0", () => {
    const { container } = render(ProgressRing, {
      props: { value: 0, max: 0 },
    });
    expect(
      container.querySelector(".done")!.getAttribute("stroke-dasharray"),
    ).toMatch(/^0 /);
  });
});
