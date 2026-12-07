import { describe, expect, it } from "vitest";
import { appAccent, colorShades, colorValue } from "./color";

describe("colorShades", () => {
  it("gives a hue name its token shades", () => {
    expect(colorShades("teal")).toEqual({
      fill: "var(--mica-label-teal)",
      soft: "var(--mica-label-teal-soft)",
      text: "var(--mica-label-teal-text)",
      on: "var(--mica-on-label-teal)",
    });
  });

  it("gives a state name the state shades", () => {
    expect(colorShades("info")).toEqual({
      fill: "var(--mica-info-solid)",
      soft: "var(--mica-info-soft)",
      text: "var(--mica-info-text)",
      on: "var(--mica-on-info)",
    });
    expect(colorValue("danger")).toBe("var(--mica-danger-solid)");
  });

  it("mixes shades from any other CSS color", () => {
    const s = colorShades("#123456");
    expect(s.fill).toBe("#123456");
    expect(s.soft).toContain("#123456 13%");
    expect(s.text).toContain("var(--mica-text)");
  });

  it("keeps colorValue as before", () => {
    expect(colorValue("red")).toBe("var(--mica-label-red)");
    expect(colorValue("tomato")).toBe("tomato");
    expect(colorValue(undefined)).toBeUndefined();
  });
});

describe("appAccent", () => {
  it("sets all four app-accent properties from a hue", () => {
    expect(appAccent("teal")).toBe(
      "--mica-app-accent: var(--mica-label-teal); " +
        "--mica-app-accent-soft: var(--mica-label-teal-soft); " +
        "--mica-app-accent-text: var(--mica-label-teal-text); " +
        "--mica-on-app-accent: var(--mica-on-label-teal)",
    );
  });
});
