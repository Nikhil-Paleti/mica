import { describe, expect, it } from "vitest";
import {
  fromMinutes,
  layoutTimeBlocks,
  toMinutes,
  type MinuteSpan,
} from "./time-layout";

const lay = (spans: MinuteSpan[], min?: number) =>
  layoutTimeBlocks(spans, (s) => s, min).map((l) => [l.column, l.columns]);

describe("layoutTimeBlocks", () => {
  it("gives blocks that don't overlap the whole width", () => {
    expect(
      lay([
        { start: 540, end: 600 },
        { start: 600, end: 660 },
      ]),
    ).toEqual([
      [0, 1],
      [0, 1],
    ]);
  });

  it("puts overlapping blocks side by side, the longer one left", () => {
    expect(
      lay([
        { start: 540, end: 570 },
        { start: 540, end: 660 },
        { start: 600, end: 630 },
      ]),
    ).toEqual([
      [1, 2],
      [0, 2],
      [1, 2],
    ]);
  });

  it("shares one lane count across a run of overlaps", () => {
    // a overlaps b, b overlaps c, a and c don't: all three in two lanes.
    expect(
      lay([
        { start: 0, end: 60 },
        { start: 30, end: 120 },
        { start: 90, end: 150 },
        { start: 200, end: 230 },
      ]),
    ).toEqual([
      [0, 2],
      [1, 2],
      [0, 2],
      [0, 1],
    ]);
  });

  it("counts a tiny block as minLength long", () => {
    expect(
      lay([
        { start: 600, end: 600 },
        { start: 610, end: 640 },
      ]),
    ).toEqual([
      [0, 2],
      [1, 2],
    ]);
    expect(
      lay(
        [
          { start: 600, end: 600 },
          { start: 610, end: 640 },
        ],
        5,
      ),
    ).toEqual([
      [0, 1],
      [0, 1],
    ]);
  });
});

describe("minutes", () => {
  it("reads and writes HH:MM", () => {
    expect(toMinutes("09:30")).toBe(570);
    expect(fromMinutes(570)).toBe("09:30");
    expect(fromMinutes(-5)).toBe("00:00");
    expect(fromMinutes(1440)).toBe("23:59");
  });
});
