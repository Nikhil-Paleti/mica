import { describe, expect, it } from "vitest";
import {
  anchorOf,
  arrowAt,
  curveBetween,
  curvePath,
  facingSides,
  nearestSide,
  pointOnCurve,
} from "./index";

const box = (x: number, y: number, width = 100, height = 40) => ({
  x,
  y,
  width,
  height,
});

describe("connector geometry", () => {
  it("finds the middle of each side", () => {
    const r = box(0, 0);
    expect(anchorOf(r, "top")).toEqual({ x: 50, y: 0 });
    expect(anchorOf(r, "right")).toEqual({ x: 100, y: 20 });
    expect(anchorOf(r, "bottom")).toEqual({ x: 50, y: 40 });
    expect(anchorOf(r, "left")).toEqual({ x: 0, y: 20 });
  });

  it("picks the sides two boxes face each other on", () => {
    expect(facingSides(box(0, 0), box(300, 0))).toEqual(["right", "left"]);
    expect(facingSides(box(300, 0), box(0, 0))).toEqual(["left", "right"]);
    expect(facingSides(box(0, 0), box(0, 200))).toEqual(["bottom", "top"]);
    expect(facingSides(box(0, 200), box(0, 0))).toEqual(["top", "bottom"]);
    // Wide cards a little apart sideways and down still meet on their sides.
    expect(facingSides(box(0, 0, 200, 40), box(240, 60, 200, 40))).toEqual([
      "right",
      "left",
    ]);
    // A point is a box with no size.
    expect(
      facingSides(box(0, 0), { x: 50, y: 300, width: 0, height: 0 }),
    ).toEqual(["bottom", "top"]);
  });

  it("finds the side nearest a point", () => {
    const r = box(0, 0);
    expect(nearestSide(r, { x: 50, y: -5 })).toBe("top");
    expect(nearestSide(r, { x: 98, y: 20 })).toBe("right");
    expect(nearestSide(r, { x: 30, y: 39 })).toBe("bottom");
    expect(nearestSide(r, { x: -20, y: 20 })).toBe("left");
  });

  it("leaves and arrives square to the sides", () => {
    const c = curveBetween({ x: 0, y: 0 }, "right", { x: 200, y: 100 }, "left");
    expect(c.c1.y).toBe(0);
    expect(c.c1.x).toBeGreaterThan(0);
    expect(c.c2.y).toBe(100);
    expect(c.c2.x).toBeLessThan(200);
    expect(pointOnCurve(c, 0)).toEqual(c.start);
    expect(pointOnCurve(c, 1)).toEqual(c.end);
    const mid = pointOnCurve(c, 0.5);
    expect(mid.x).toBeCloseTo(100);
    expect(mid.y).toBeCloseTo(50);
    expect(curvePath(c)).toMatch(/^M0 0C[\d.]+ 0 [\d.]+ 100 200 100$/);
  });

  it("bends gently toward a free end", () => {
    const c = curveBetween(
      { x: 0, y: 0 },
      undefined,
      { x: 90, y: 0 },
      undefined,
    );
    expect(c.c1).toEqual({ x: 30, y: 0 });
    expect(c.c2).toEqual({ x: 60, y: 0 });
  });

  it("draws an arrowhead pointing the way the curve arrives", () => {
    const c = curveBetween({ x: 0, y: 0 }, "right", { x: 100, y: 0 }, "left");
    // Arrives from the left, so the head's base sits to the left of the tip.
    expect(arrowAt(c, 10)).toBe("M90 4.5L100 0L90 -4.5Z");
    expect(arrowAt(c, 10, true)).toBe("M10 -4.5L0 0L10 4.5Z");
  });
});
