import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import Stat from "./Stat.svelte";

describe("Stat", () => {
  it("is a group named by its label with the value", () => {
    render(Stat, {
      props: { label: "Done this week", value: 12, unit: "of 31" },
    });
    const group = screen.getByRole("group", { name: "Done this week" });
    expect(group).toHaveTextContent("12");
    expect(group).toHaveTextContent("of 31");
  });

  it("says which way a change went and whether it is good", () => {
    const { container } = render(Stat, {
      props: {
        label: "Focus",
        value: "4h",
        change: "+30m",
        trend: "up",
        good: true,
        detail: "Since Monday",
      },
    });
    const change = container.querySelector(".mica-stat-change") as HTMLElement;
    expect(change).toHaveTextContent("up +30m");
    expect(change.classList.contains("good")).toBe(true);
    expect(screen.getByText("Since Monday")).toBeTruthy();
  });

  it("leaves a change gray when it's neither good nor bad, and draws an aside", () => {
    const aside = createRawSnippet(() => ({
      render: () => "<i data-aside></i>",
    }));
    const { container } = render(Stat, {
      props: { label: "Open", value: 7, change: "0", trend: "flat", aside },
    });
    const change = container.querySelector(".mica-stat-change") as HTMLElement;
    expect(change.className).not.toMatch(/good|bad/);
    expect(container.querySelector("[data-aside]")).not.toBeNull();
  });

  it("marks a change that is bad news, and says a flat trend in words", () => {
    const { container } = render(Stat, {
      props: {
        label: "Open bugs",
        value: 7,
        change: "+2",
        trend: "up",
        good: false,
      },
    });
    const change = container.querySelector(".mica-stat-change") as HTMLElement;
    expect(change).toHaveClass("bad");
    expect(change).not.toHaveClass("good");
    const flat = render(Stat, {
      props: { label: "Streak", value: 18, change: "0", trend: "flat" },
    });
    expect(flat.container.querySelector(".mica-stat-change")).toHaveTextContent(
      "no change 0",
    );
  });

  it("takes a size and leaves out what it isn't given", () => {
    const { container } = render(Stat, {
      props: { label: "Streak", value: 18, size: "lg", class: "mine" },
    });
    const group = screen.getByRole("group", { name: "Streak" });
    expect(group).toHaveClass("mica-stat", "lg", "mine");
    for (const part of [
      ".mica-stat-unit",
      ".mica-stat-change",
      ".mica-stat-aside",
      ".mica-stat-detail",
    ])
      expect(container.querySelector(part)).toBeNull();
  });
});
