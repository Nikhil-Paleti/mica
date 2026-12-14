import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import AppMark from "./AppMark.svelte";

describe("AppMark", () => {
  it("falls back to the name's first letter on the accent tile", () => {
    render(AppMark, { props: { name: "Tasks" } });
    const mark = screen.getByRole("img", { name: "Tasks" });
    expect(mark.textContent?.trim()).toBe("T");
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
      props: { name: "Teams", icon: "layers", color: "teal", size: "lg" },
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
      props: { name: "Tasks", decorative: true },
    });
    expect(screen.queryByRole("img")).toBeNull();
    expect(
      container.querySelector("[data-app-mark]")?.getAttribute("aria-hidden"),
    ).toBe("true");
  });

  it("takes a size in px, with the icon at 60% of the tile", () => {
    const { container } = render(AppMark, {
      props: { name: "Docs", icon: "layers", size: 50 },
    });
    const el = container.querySelector("[data-app-mark]") as HTMLElement;
    expect(el.style.getPropertyValue("--size")).toBe("50px");
    const svg = el.querySelector('[data-icon="layers"]') as SVGElement;
    expect(svg.style.width).toBe("30px");
  });

  it("uses the first letter of a trimmed name, and can go without a tile", () => {
    const { container } = render(AppMark, {
      props: { name: "  notes", bare: true },
    });
    const el = container.querySelector("[data-app-mark]") as HTMLElement;
    expect(el.textContent?.trim()).toBe("N");
    expect(el).toHaveClass("mica-app-mark", "bare");
    expect(el.style.getPropertyValue("--tile")).toBe("");
  });
});
