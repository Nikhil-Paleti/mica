import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import EstimateBar from "./EstimateBar.svelte";
import { formatDuration } from "../utils/duration";

const parts = (container: HTMLElement) =>
  [...container.querySelectorAll(".mica-meter-track i")].map((i) => [
    i.className.replace(/\s*svelte-\S+/, "").replace("mica-meter-track-", ""),
    parseFloat((i as HTMLElement).style.width),
  ]);

describe("EstimateBar", () => {
  it("is a meter of time spent against the estimate", () => {
    const { container } = render(EstimateBar, {
      props: {
        value: 30,
        limit: 120,
        label: "Time on ENG-12",
        format: formatDuration,
      },
    });
    const meter = screen.getByRole("meter", { name: "Time on ENG-12" });
    expect(meter).toHaveAttribute("aria-valuenow", "30");
    expect(meter).toHaveAttribute("aria-valuemax", "120");
    expect(meter).toHaveAttribute(
      "aria-valuetext",
      "30m spent of 2h estimated",
    );
    expect(container).toHaveTextContent("30m / 2h");
    expect(parts(container)).toEqual([["used", 25]]);
    expect(meter).not.toHaveClass("over");
  });

  it("draws the overrun in danger, with a tick at the estimate", () => {
    const { container } = render(EstimateBar, {
      props: {
        value: 150,
        limit: 120,
        label: "Time",
        format: formatDuration,
      },
    });
    const meter = screen.getByRole("meter", { name: "Time" });
    expect(meter).toHaveAttribute(
      "aria-valuetext",
      "2h 30m spent of 2h estimated, 30m over",
    );
    expect(meter).toHaveClass("over");
    expect(parts(container)).toEqual([
      ["used", 80],
      ["used-over", 20],
    ]);
    expect(container.querySelector(".mica-meter-track-limit")).not.toBeNull();
  });

  it("with no estimate, is an outline and gives the amount alone", () => {
    const { container } = render(EstimateBar, {
      props: { value: 45, label: "Time", format: formatDuration, text: true },
    });
    expect(
      screen.getByRole("img", { name: "Time: 45m spent, no estimate" }),
    ).toBeInTheDocument();
    expect(container).toHaveTextContent("45m");
    expect(container.querySelector(".mica-meter-track")).toHaveClass("unset");
    expect(parts(container)).toEqual([]);
  });

  it("can leave the text out", () => {
    const { container } = render(EstimateBar, {
      props: { value: 45, limit: 60, label: "Time", text: false },
    });
    expect(container.querySelector(".mica-estimate-bar-amount")).toBeNull();
  });
});
