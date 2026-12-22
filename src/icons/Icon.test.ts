import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Icon from "./Icon.svelte";
import { addIcons, iconNames, iconPath } from "./icons";

describe("Icon", () => {
  it("draws a built-in icon as decoration by default", () => {
    const { container } = render(Icon, { props: { name: "plus" } });
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("data-icon")).toBe("plus");
    expect(svg.querySelector("path")?.getAttribute("d")).toBe(iconPath("plus"));
    expect(svg.style.width).toBe("var(--mica-icon-md)");
  });

  it("is an image with a name when labelled, and takes a size in px", () => {
    render(Icon, { props: { name: "clock", label: "Due", size: 24 } });
    const img = screen.getByRole("img", { name: "Due" });
    expect(img.style.width).toBe("24px");
  });

  it("takes a label hue, a state or any CSS color", () => {
    const { container, rerender } = render(Icon, {
      props: { name: "flag", color: "pink" },
    });
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("color", "var(--mica-label-pink)");
    rerender({ name: "flag", color: "danger" });
    expect(svg).toHaveAttribute("color", "var(--mica-danger-solid)");
    // An attribute, so an app's own style or class still wins.
    rerender({ name: "flag", color: undefined, style: "color: red" });
    expect(svg).not.toHaveAttribute("color");
    expect(svg.style.color).toBe("red");
  });

  it("covers what an app's sidebar and tabs need", () => {
    for (const name of [
      "plus",
      "clock",
      "projects",
      "checklist",
      "inbox",
      "today",
      "calendar-week",
      "settings",
      "search",
      "in-progress",
      "target",
      "camera",
      "bot",
      "hourglass",
      "bookmark",
      "lightbulb",
      "thumbs-up",
      "thumbs-down",
    ]) {
      expect(iconNames).toContain(name);
    }
  });

  it("lets apps add icons but not replace mica's", () => {
    addIcons({ "test-leaf": "M4 20C4 10 10 4 20 4c0 10-6 16-16 16Z" });
    const { container } = render(Icon, { props: { name: "test-leaf" } });
    expect(container.querySelector("path")?.getAttribute("d")).toMatch(/^M4/);
    expect(() => addIcons({ plus: "M0 0" })).toThrow(/built-in/);
    expect(iconPath("plus")).toMatch(/^M440-440/);
  });

  it("draws Material glyphs on Material's grid, filled on request", () => {
    const { container } = render(Icon, {
      props: { name: "star", filled: true },
    });
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg.getAttribute("viewBox")).toBe("0 -960 960 960");
    expect(svg.querySelector("path")?.getAttribute("d")).toBe(
      iconPath("star", true),
    );
    expect(iconPath("star", true)).not.toBe(iconPath("star"));
  });

  it("still draws an app's stroke glyph on the 24px grid", () => {
    addIcons({ "test-stroke": "M4 4h16" });
    const { container } = render(Icon, { props: { name: "test-stroke" } });
    const svg = container.querySelector("svg") as SVGElement;
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    expect(svg.querySelector("path")?.classList.contains("stroke")).toBe(true);
  });

  it("draws nothing for an unknown name", () => {
    const { container } = render(Icon, { props: { name: "nope" } });
    expect(container.querySelector("path")).toBeNull();
  });
});
