import { describe, expect, it } from "vitest";
import { place, type Box } from "./floating";

const box = (top: number, left: number, width = 100, height = 32): Box => ({
  top,
  left,
  width,
  height,
  right: left + width,
  bottom: top + height,
});
const viewport = { width: 800, height: 600 };

describe("place", () => {
  it("opens below and aligned to the start by default", () => {
    expect(place(box(100, 50), { width: 200, height: 150 }, viewport)).toEqual({
      top: 136,
      left: 50,
      side: "bottom",
    });
  });

  it("flips above when there is more room there", () => {
    const spot = place(box(500, 50), { width: 200, height: 200 }, viewport);
    expect(spot.side).toBe("top");
    expect(spot.top).toBe(500 - 4 - 200);
  });

  it("aligns the right edges with align end", () => {
    const spot = place(box(100, 300), { width: 200, height: 100 }, viewport, {
      align: "end",
    });
    expect(spot.left).toBe(400 - 200);
  });

  it("stays inside the viewport margin", () => {
    const spot = place(box(100, 750), { width: 200, height: 100 }, viewport);
    expect(spot.left).toBe(800 - 8 - 200);
  });

  it("pins to the top margin when taller than the viewport", () => {
    const spot = place(box(10, 10), { width: 100, height: 900 }, viewport);
    expect(spot.top).toBe(8);
  });
});
