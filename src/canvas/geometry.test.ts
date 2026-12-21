import { describe, expect, it } from "vitest";
import {
  boundsOf,
  detailAt,
  fitView,
  bowAround,
  crossings,
  curveBetween,
  labelAt,
  intersects,
  nearestIn,
  snapTo,
  toCanvas,
  toScreen,
  viewRect,
  zoomAt,
} from "./index";

describe("canvas geometry", () => {
  const view = { x: 100, y: 50, scale: 2 };

  it("turns screen points into canvas points and back", () => {
    expect(toCanvas(view, { x: 40, y: 20 })).toEqual({ x: 120, y: 60 });
    expect(toScreen(view, { x: 120, y: 60 })).toEqual({ x: 40, y: 20 });
  });

  it("zooms around a point, keeping it under the same spot", () => {
    const at = { x: 200, y: 100 };
    const before = toCanvas(view, at);
    const next = zoomAt(view, 0.5, at);
    expect(next.scale).toBe(0.5);
    expect(toCanvas(next, at)).toEqual(before);
  });

  it("knows the box a view shows", () => {
    expect(viewRect(view, { width: 400, height: 200 })).toEqual({
      x: 100,
      y: 50,
      width: 200,
      height: 100,
    });
  });

  it("finds the bounds of boxes, or none", () => {
    expect(boundsOf([])).toBeUndefined();
    expect(
      boundsOf([
        { x: 0, y: 10, width: 10, height: 10 },
        { x: -5, y: 40, width: 10, height: 5 },
      ]),
    ).toEqual({ x: -5, y: 10, width: 15, height: 35 });
  });

  it("tells when boxes overlap", () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    expect(intersects(a, { x: 5, y: 5, width: 10, height: 10 })).toBe(true);
    expect(intersects(a, { x: 11, y: 0, width: 10, height: 10 })).toBe(false);
  });

  it("fits bounds in a view, centered and never above 100% by default", () => {
    const fit = fitView(
      { x: 0, y: 0, width: 1000, height: 500 },
      { width: 600, height: 400 },
      { padding: 50 },
    );
    expect(fit.scale).toBe(0.5);
    // The bounds' center sits at the view's center.
    expect(toScreen(fit, { x: 500, y: 250 })).toEqual({ x: 300, y: 200 });
    const small = fitView(
      { x: 0, y: 0, width: 10, height: 10 },
      { width: 600, height: 400 },
    );
    expect(small.scale).toBe(1);
  });

  it("fits in the room that padding for each edge leaves", () => {
    const fit = fitView(
      { x: 0, y: 0, width: 1000, height: 500 },
      { width: 600, height: 400 },
      { padding: { top: 80, right: 50, bottom: 70, left: 50 } },
    );
    // 500 by 250 of room: 0.5 across, 0.5 down.
    expect(fit.scale).toBe(0.5);
    // The bounds' top sits 80px down, clear of a bar at the top.
    expect(toScreen(fit, { x: 0, y: 0 })).toEqual({ x: 50, y: 80 });
  });

  it("snaps to a grid, or not at all for 0", () => {
    expect(snapTo(13, 8)).toBe(16);
    expect(snapTo(-3, 8)).toBe(0);
    expect(snapTo(13, 0)).toBe(13);
  });

  it("names the detail level for a zoom", () => {
    expect(detailAt(1)).toBe("full");
    expect(detailAt(0.75)).toBe("full");
    expect(detailAt(0.6)).toBe("compact");
    expect(detailAt(0.3)).toBe("overview");
    expect(detailAt(0.6, { compact: 0.5 })).toBe("full");
  });

  it("finds the nearest box in a direction, straight ahead first", () => {
    const from = { x: 0, y: 0, width: 10, height: 10 };
    const boxes: [string, typeof from][] = [
      ["ahead", { x: 40, y: 0, width: 10, height: 10 }],
      ["side", { x: 20, y: 30, width: 10, height: 10 }],
      ["behind", { x: -40, y: 0, width: 10, height: 10 }],
    ];
    expect(nearestIn(from, "right", boxes)).toBe("ahead");
    expect(nearestIn(from, "left", boxes)).toBe("behind");
    expect(nearestIn(from, "down", boxes)).toBe("side");
    expect(nearestIn(from, "up", boxes)).toBeUndefined();
  });

  it("bows a line over or under the boxes in a row between its ends", () => {
    const a = { x: 0, y: 100, width: 100, height: 40 };
    const b = { x: 400, y: 100, width: 100, height: 40 };
    const middle = { x: 200, y: 100, width: 100, height: 40 };
    const far = { x: 200, y: -400, width: 100, height: 40 };
    const straight = curveBetween(
      { x: 100, y: 120 },
      "right",
      { x: 400, y: 120 },
      "left",
    );
    expect(crossings(straight, [middle, far])).toBe(1);
    const over = bowAround(a, b, "top", [middle, far]);
    expect(over.start).toEqual({ x: 50, y: 100 });
    expect(over.end).toEqual({ x: 450, y: 100 });
    // Over the row, clear of it by the gap, and not as far as the box up high.
    expect(crossings(over, [middle, far])).toBe(0);
    expect(labelAt(over, [middle]).y).toBeCloseTo(76);
    const under = bowAround(a, b, "bottom", [middle]);
    expect(crossings(under, [middle])).toBe(0);
    expect(labelAt(under, []).y).toBeCloseTo(164);
  });

  it("moves a label off a box it would sit on", () => {
    const c = curveBetween({ x: 0, y: 0 }, "right", { x: 400, y: 0 }, "left");
    const on = { x: 150, y: -20, width: 100, height: 40 };
    const at = labelAt(c, [on]);
    expect(at.x < 142 || at.x > 258).toBe(true);
  });
});
