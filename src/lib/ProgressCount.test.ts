import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import ProgressCount from "./ProgressCount.svelte";

describe("ProgressCount", () => {
  it("shows a short count beside a small bar", () => {
    const { container } = render(ProgressCount, {
      props: { done: 1, total: 3, label: "Sub-tasks of WRK-4" },
    });
    const bar = screen.getByRole("progressbar", { name: "Sub-tasks of WRK-4" });
    expect(bar).toHaveAttribute("aria-valuenow", "1");
    expect(bar).toHaveAttribute("aria-valuemax", "3");
    expect(screen.getByText("1/3")).toBeTruthy();
    expect(container.querySelector(".progress-count")).not.toHaveClass(
      "finished",
    );
  });

  it("says it in words and turns green when all are done", () => {
    const { container } = render(ProgressCount, {
      props: { done: 3, total: 3, label: "Sub-tasks", format: "long" },
    });
    expect(screen.getByText("3 of 3 done")).toBeTruthy();
    expect(container.querySelector(".progress-count")).toHaveClass("finished");
    expect(
      container
        .querySelector<HTMLElement>(".bar")!
        .style.getPropertyValue("--fill"),
    ).toBe("var(--mica-ok-solid)");
  });
});
