import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import AppMark from "./AppMark.svelte";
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

  it("covers what slate's sidebar and tabs need", () => {
    for (const name of [
      "plus",
      "clock",
      "projects",
      "checklist",
      "inbox",
      "today",
      "settings",
      "search",
      "in-progress",
      "book",
      "dumbbell",
      "drop",
      "pen",
      "music",
      "cpu",
      "target",
      "server",
      "paddle",
      "cog",
      "package",
      "printer",
      "camera",
      "compass",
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
    expect(iconPath("plus")).toBe("M12 5v14M5 12h14");
  });

  it("draws nothing for an unknown name", () => {
    const { container } = render(Icon, { props: { name: "nope" } });
    expect(container.querySelector("path")).toBeNull();
  });
});

describe("AppMark", () => {
  it("falls back to the name's first letter on the accent tile", () => {
    render(AppMark, { props: { name: "slate" } });
    const mark = screen.getByRole("img", { name: "slate" });
    expect(mark.textContent?.trim()).toBe("S");
    expect(mark.style.getPropertyValue("--size")).toBe("var(--mica-tile-sm)");
  });

  it("draws the app's own mark, which wins over icon and src", () => {
    const mark = createRawSnippet(() => ({
      render: () => '<svg data-own viewBox="0 0 32 32"></svg>',
    }));
    const { container } = render(AppMark, {
      props: { name: "mica", mark, icon: "layers", src: "/x.png" },
    });
    expect(container.querySelector("[data-own]")).not.toBeNull();
    expect(container.querySelector("[data-icon]")).toBeNull();
    expect(container.querySelector("img")).toBeNull();
  });

  it("takes an icon, an image, a hue and a size", () => {
    const { container, unmount } = render(AppMark, {
      props: { name: "tessera", icon: "layers", color: "teal", size: "lg" },
    });
    const el = container.querySelector("[data-app-mark]") as HTMLElement;
    expect(el.querySelector('[data-icon="layers"]')).not.toBeNull();
    expect(el.style.getPropertyValue("--tile")).toBe("var(--mica-label-teal)");
    expect(el.style.getPropertyValue("--size")).toBe("var(--mica-tile-lg)");
    unmount();
    const r = render(AppMark, { props: { name: "site", src: "/mark.png" } });
    expect(r.container.querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("can be hidden when the name is written beside it", () => {
    const { container } = render(AppMark, {
      props: { name: "slate", decorative: true },
    });
    expect(screen.queryByRole("img")).toBeNull();
    expect(
      container.querySelector("[data-app-mark]")?.getAttribute("aria-hidden"),
    ).toBe("true");
  });
});
