import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import CalendarBlock from "./CalendarBlock.svelte";

describe("CalendarBlock", () => {
  it("writes its title and a time range on the 12-hour clock", () => {
    const { container } = render(CalendarBlock, {
      props: { title: "Design review", start: "10:00", end: "11:30" },
    });
    expect(screen.getByText("Design review")).toBeTruthy();
    const time = container.querySelector(".mica-calendar-block-time")!;
    expect(time.textContent?.replace(/\s/g, " ")).toMatch(
      /^10:00\s?[–-]\s?11:30\sAM$/,
    );
  });

  it("writes a start alone, a 24-hour clock and a time of its own", () => {
    const { container, rerender } = render(CalendarBlock, {
      props: { title: "Run", start: "09:00" },
    });
    const time = () =>
      container
        .querySelector(".mica-calendar-block-time")
        ?.textContent?.replace(/\s/g, " ");
    expect(time()).toBe("9:00 AM");
    rerender({ title: "Run", start: "09:00", hourCycle: 24 });
    expect(time()).toBe("09:00");
    rerender({ title: "Run", start: "09:00", time: "All day" });
    expect(time()).toBe("All day");
    rerender({ title: "Run", start: "nope", time: undefined });
    expect(time()).toBeUndefined();
  });

  it("takes a color as a fill and bar, and its states as classes", () => {
    const { container } = render(CalendarBlock, {
      props: {
        title: "Lunch",
        color: "blue",
        variant: "outline",
        short: true,
        selected: true,
        overdue: true,
        start: "12:30",
      },
    });
    const root = container.querySelector(".mica-calendar-block") as HTMLElement;
    expect(root).toHaveClass("bar", "outline", "short", "selected");
    expect(root.style.getPropertyValue("--hue")).toBe("var(--mica-label-blue)");
    expect(container.querySelector(".mica-calendar-block-time")).toHaveClass(
      "overdue",
    );
  });

  it("keeps the start beside the title on one line, the range for readers", () => {
    const { container, rerender } = render(CalendarBlock, {
      props: { title: "Standup", start: "09:30", end: "10:00", short: true },
    });
    const root = container.querySelector(".mica-calendar-block")!;
    const start = () => container.querySelector(".mica-calendar-block-start");
    expect(root).toHaveClass("timed");
    expect(start()?.textContent?.trim().replace(/\s/g, " ")).toBe("9:30 AM");
    expect(start()).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector(".mica-calendar-block-time")).toBeTruthy();
    rerender({
      title: "Standup",
      start: "09:30",
      time: "All day",
      short: true,
    });
    expect(start()).toBeNull();
    expect(root).not.toHaveClass("timed");
  });

  it("names its whole title on hover, for a title cut short", () => {
    const { container } = render(CalendarBlock, {
      props: { title: "Design review with the team" },
    });
    expect(
      container.querySelector(".mica-calendar-block-title"),
    ).toHaveAttribute("title", "Design review with the team");
  });

  it("writes a running block from its start to now, kept on one line", () => {
    const { container, rerender } = render(CalendarBlock, {
      props: {
        title: "Fix the calendar",
        start: "20:07",
        end: "20:30",
        running: true,
        short: true,
      },
    });
    const text = (selector: string) =>
      container
        .querySelector(selector)
        ?.textContent?.trim()
        .replace(/\s/g, " ");
    expect(container.querySelector(".mica-calendar-block")).toHaveClass(
      "timed",
    );
    // The one-line spot holds the whole "start – now", not the start alone.
    expect(text(".mica-calendar-block-start")).toBe("8:07 PM – now");
    expect(text(".mica-calendar-block-time")).toBe("8:07 PM – now");
    expect(text(".mica-visually-hidden")).toBe("8:07 PM – now");
    rerender({
      title: "Fix the calendar",
      start: "20:07",
      running: true,
      hourCycle: 24,
      labels: { running: (from: string) => `${from} – jetzt` },
    });
    expect(text(".mica-calendar-block-time")).toBe("20:07 – jetzt");
  });

  it("marks a range with AM or PM, which needs a wider block to fit", () => {
    const { container, rerender } = render(CalendarBlock, {
      props: { title: "Design review", start: "10:00", end: "11:30" },
    });
    const root = container.querySelector(".mica-calendar-block")!;
    expect(root).toHaveClass("long");
    rerender({
      title: "Design review",
      start: "10:00",
      end: "11:30",
      hourCycle: 24,
    });
    expect(root).not.toHaveClass("long");
  });
});
