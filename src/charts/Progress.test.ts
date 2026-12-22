import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RingHarness from "./fixtures/RingHarness.svelte";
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
    const done = container.querySelector(".mica-progress-ring-done")!;
    const length = 2 * Math.PI * 9;
    const [on] = done.getAttribute("stroke-dasharray")!.split(" ").map(Number);
    expect(on).toBeCloseTo(length / 4);
  });

  it("keeps its track clear of the arc on both sides", () => {
    const { container } = render(ProgressRing, {
      props: { value: 1, max: 4, size: 20, thickness: 2 },
    });
    const track = container.querySelector(".mica-progress-ring-track")!;
    const length = 2 * Math.PI * 9;
    expect(parseFloat(track.getAttribute("stroke-dasharray")!)).toBeCloseTo(
      length * 0.75 - 8,
    );
    expect(Number(track.getAttribute("stroke-dashoffset"))).toBeCloseTo(
      -(length / 4 + 4),
    );
  });

  it("shows nothing done when max is 0", () => {
    const { container } = render(ProgressRing, {
      props: { value: 0, max: 0 },
    });
    expect(
      container
        .querySelector(".mica-progress-ring-done")!
        .getAttribute("stroke-dasharray"),
    ).toMatch(/^0 /);
  });

  it("draws only its track when empty, with no dot from the arc's round cap", () => {
    const { container, rerender } = render(ProgressRing, {
      props: { value: 0, max: 4 },
    });
    const done = container.querySelector(".mica-progress-ring-done")!;
    expect(done).toHaveAttribute("visibility", "hidden");
    expect(container.querySelector(".mica-progress-ring-track")).toBeTruthy();
    rerender({ value: 1, max: 4 });
    expect(done).not.toHaveAttribute("visibility");
  });
});

describe("ProgressRing with press actions", () => {
  it("is a button named by its label that presses on click", async () => {
    const onpress = vi.fn();
    const { container } = render(RingHarness, { props: { onpress } });
    const button = screen.getByRole("button", { name: "Read, 2 of 4" });
    expect(button.getAttribute("data-value")).toBe("2");
    expect(container.querySelector("[data-center]")).not.toBeNull();
    await userEvent.setup().click(button);
    expect(onpress).toHaveBeenCalledOnce();
  });

  it("calls onlongpress after a hold, and the click after it does nothing", async () => {
    vi.useFakeTimers();
    try {
      const onpress = vi.fn();
      const onlongpress = vi.fn();
      render(RingHarness, { props: { onpress, onlongpress } });
      const button = screen.getByRole("button");
      await fireEvent.pointerDown(button, { button: 0 });
      vi.advanceTimersByTime(499);
      expect(onlongpress).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(onlongpress).toHaveBeenCalledOnce();
      await fireEvent.pointerUp(button);
      await fireEvent.click(button);
      expect(onpress).not.toHaveBeenCalled();
      // The next ordinary tap presses again.
      await fireEvent.pointerDown(button, { button: 0 });
      await fireEvent.pointerUp(button);
      await fireEvent.click(button);
      expect(onpress).toHaveBeenCalledOnce();
    } finally {
      vi.useRealTimers();
    }
  });

  it("a short tap is only a press", async () => {
    vi.useFakeTimers();
    try {
      const onpress = vi.fn();
      const onlongpress = vi.fn();
      render(RingHarness, { props: { onpress, onlongpress } });
      const button = screen.getByRole("button");
      await fireEvent.pointerDown(button, { button: 0 });
      vi.advanceTimersByTime(200);
      await fireEvent.pointerUp(button);
      await fireEvent.click(button);
      vi.advanceTimersByTime(1000);
      expect(onpress).toHaveBeenCalledOnce();
      expect(onlongpress).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("long-presses from the keyboard and on right-click, and says how", async () => {
    const onpress = vi.fn();
    const onlongpress = vi.fn();
    render(RingHarness, {
      props: { onpress, onlongpress, longPressLabel: "Skip today" },
    });
    const button = screen.getByRole("button", { name: "Read, 2 of 4" });
    expect(button).toHaveAccessibleDescription(
      "Skip today: hold, or Shift+Enter",
    );
    expect(button.getAttribute("aria-keyshortcuts")).toBe("Shift+Enter");
    button.focus();
    const user = userEvent.setup();
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    expect(onlongpress).toHaveBeenCalledOnce();
    expect(onpress).not.toHaveBeenCalled();
    await user.keyboard("{Enter}");
    expect(onpress).toHaveBeenCalledOnce();
    await fireEvent.contextMenu(button, { button: 2 });
    expect(onlongpress).toHaveBeenCalledTimes(2);
    await user.click(button);
    expect(onpress).toHaveBeenCalledTimes(2);
  });

  it("says the value in its button name, in other words when given", async () => {
    const { default: ProgressRing } = await import("./ProgressRing.svelte");
    render(ProgressRing, {
      props: {
        value: 1500,
        max: 3000,
        label: "Steps",
        onpress: () => {},
        locale: "de",
        labels: { value: (v: string, m: string) => `${v} von ${m}` },
      },
    });
    expect(
      screen.getByRole("button", { name: "Steps, 1.500 von 3.000" }),
    ).toBeTruthy();
  });

  it("stays a plain progressbar with no actions", () => {
    render(RingHarness);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("progressbar", { name: "Read" })).toBeTruthy();
  });
});

describe("ProgressRing done style", () => {
  it("keeps the plain ring by default when full", () => {
    const { container } = render(ProgressRing, {
      props: { value: 1, max: 1, size: 44 },
    });
    expect(container.querySelector(".mica-progress-ring-solid")).toBeNull();
  });

  it("fills and ticks when full with doneStyle tick, without a burst on first paint", () => {
    const { container } = render(ProgressRing, {
      props: { value: 1, max: 1, size: 44, doneStyle: "tick", color: "teal" },
    });
    expect(container.querySelector(".mica-progress-ring-solid")).not.toBeNull();
    expect(container.querySelector(".mica-progress-ring-check")).not.toBeNull();
    expect(container.querySelector(".mica-progress-ring-burst")).toBeNull();
    const root = container.querySelector(".mica-progress-ring") as HTMLElement;
    expect(root.style.getPropertyValue("--on")).toBe(
      "var(--mica-on-label-teal)",
    );
  });

  it("bursts when it becomes full and hides its center", async () => {
    const { container, rerender } = render(ProgressRing, {
      props: { value: 0, max: 1, size: 44, doneStyle: "tick" },
    });
    expect(container.querySelector(".mica-progress-ring-burst")).toBeNull();
    await rerender({ value: 1, max: 1, size: 44, doneStyle: "tick" });
    expect(
      container.querySelectorAll(
        ".mica-progress-ring-burst .mica-progress-ring-spark",
      ),
    ).toHaveLength(8);
    expect(container.querySelector(".mica-progress-ring-check")).not.toBeNull();
  });

  it("is a toggle button with aria-pressed when toggle is set", async () => {
    const { rerender } = render(ProgressRing, {
      props: {
        value: 0,
        max: 1,
        label: "Water",
        toggle: true,
        doneStyle: "tick",
        onpress: () => {},
      },
    });
    const button = screen.getByRole("button", { name: "Water, 0 of 1" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await rerender({
      value: 1,
      max: 1,
      label: "Water",
      toggle: true,
      doneStyle: "tick",
      onpress: () => {},
    });
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("has no aria-pressed without toggle", () => {
    render(ProgressRing, {
      props: { value: 1, max: 3, label: "Read", onpress: () => {} },
    });
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
  });
});
