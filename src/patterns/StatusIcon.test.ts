import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import PriorityIcon from "./PriorityIcon.svelte";
import StatusIcon from "./StatusIcon.svelte";

describe("StatusIcon", () => {
  it("tints by priority, but not when done", () => {
    const { container, rerender } = render(StatusIcon, {
      props: { status: "todo", priority: 1 },
    });
    const svg = () => container.querySelector("svg")!;
    expect(svg()).toHaveClass("p1");
    rerender({ status: "in_progress", priority: 0 });
    expect(svg()).toHaveClass("p0");
    rerender({ status: "done", priority: 1 });
    expect(svg()).not.toHaveClass("p1");
    rerender({ status: "todo", priority: undefined });
    expect(svg().getAttribute("class")).not.toMatch(/\bp\d\b/);
  });

  it("keeps the in-progress fill in its status color under a priority", () => {
    const source = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "StatusIcon.svelte"),
      "utf8",
    );
    const rule = (selector: string) =>
      source.match(new RegExp(`\\${selector} \\{([^}]*)\\}`))![1]!;
    for (const level of ["p1", "p2", "p3", "p4"]) {
      expect(rule(`.${level}`)).toContain("--ring:");
      expect(rule(`.${level}`)).not.toContain("--tone:");
    }
    expect(rule(".mica-status-icon-ring")).toContain("stroke: var(--ring)");
    expect(rule(".mica-status-icon-fill")).toContain("fill: var(--tone)");
  });

  it("draws clock hands in its ring while waiting; a priority tints the ring", () => {
    const { container } = render(StatusIcon, {
      props: { status: "waiting", priority: 2 },
    });
    expect(screen.getByRole("img", { name: "Waiting" })).toBeTruthy();
    expect(container.querySelector(".mica-status-icon-ring")).toBeTruthy();
    expect(container.querySelector(".mica-status-icon-hands")).toBeTruthy();
    expect(container.querySelector(".mica-status-icon-fill")).toBeNull();
    expect(container.querySelector("svg")).toHaveClass("p2");
  });

  it("is an image named by its status", () => {
    render(StatusIcon, { props: { status: "in_progress" } });
    expect(screen.getByRole("img", { name: "In progress" })).toBeTruthy();
  });

  it("hides itself when its name is written beside it", () => {
    const { container } = render(StatusIcon, {
      props: { status: "done", label: "" },
    });
    expect(screen.queryByRole("img")).toBeNull();
    expect(container.querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("draws a slice for progress and a full disc at 1", () => {
    const { container, rerender } = render(StatusIcon, {
      props: { status: "in_progress", progress: 0.25 },
    });
    expect(
      container.querySelector(".mica-status-icon-fill")!.getAttribute("d"),
    ).toBe("M7 7V3A4 4 0 0 1 11.000 7.000z");
    rerender({ status: "in_progress", progress: 1 });
    expect(
      container.querySelector(".mica-status-icon-fill")!.getAttribute("d"),
    ).toMatch(/^M7 3a4/);
  });
});

describe("PriorityIcon", () => {
  it("fills bars by priority", () => {
    const { container } = render(PriorityIcon, { props: { priority: 3 } });
    expect(screen.getByRole("img", { name: "Medium" })).toBeTruthy();
    expect(
      container.querySelectorAll(".mica-priority-icon-bar.on"),
    ).toHaveLength(2);
  });

  it("draws urgent as a filled box", () => {
    const { container } = render(PriorityIcon, { props: { priority: 1 } });
    expect(screen.getByRole("img", { name: "Urgent" })).toBeTruthy();
    expect(container.querySelector(".mica-priority-icon-box")).not.toBeNull();
  });
});
