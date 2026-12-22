import { describe, expect, it } from "vitest";
import { formatDuration, parseDuration } from "./duration";

describe("duration", () => {
  it("reads minutes, clock times, units and mixes", () => {
    expect(parseDuration("90")).toBe(90);
    expect(parseDuration("1:30")).toBe(90);
    expect(parseDuration("45m")).toBe(45);
    expect(parseDuration("1h30")).toBe(90);
    expect(parseDuration("1h 5")).toBe(65);
    expect(parseDuration("1d 2h30", { dayMinutes: 480 })).toBe(630);
    expect(parseDuration("1h 30m")).toBe(90);
    expect(parseDuration("1 hour 30 min")).toBe(90);
    expect(parseDuration("1.5h")).toBe(90);
    expect(parseDuration(" 2H ")).toBe(120);
  });

  it("reads days only when a day's length is given", () => {
    expect(parseDuration("1d")).toBeNull();
    expect(parseDuration("1d", { dayMinutes: 480 })).toBe(480);
    expect(parseDuration("2d 4h", { dayMinutes: 480 })).toBe(1200);
  });

  it("refuses what it can't read", () => {
    for (const text of [
      "",
      "soon",
      "-30m",
      "1:75",
      "1h75",
      "1h30 2",
      "30m 5",
      "h",
      "3 weeks",
    ]) {
      expect(parseDuration(text)).toBeNull();
    }
  });

  it("writes it back short", () => {
    expect(formatDuration(0)).toBe("0m");
    expect(formatDuration(45)).toBe("45m");
    expect(formatDuration(120)).toBe("2h");
    expect(formatDuration(90)).toBe("1h 30m");
    expect(formatDuration(2400)).toBe("40h");
    expect(formatDuration(2400, { dayMinutes: 480 })).toBe("5d");
    expect(formatDuration(600, { dayMinutes: 480 })).toBe("1d 2h");
    expect(formatDuration(-120)).toBe("−2h");
  });
});
