import { describe, expect, it } from "vitest";
import {
  addDays,
  addMinutes,
  addMonths,
  formatDate,
  formatLength,
  formatTime,
  fromISODate,
  monthGrid,
  parseTime,
  splitTime,
} from "./dates";

describe("dates", () => {
  it("rejects dates that don't exist", () => {
    expect(fromISODate("2026-02-30")).toBeNull();
    expect(fromISODate("2026-12-07")?.getDate()).toBe(7);
  });

  it("adds days and months across edges", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-03-15", -3)).toBe("2025-12-15");
  });

  it("builds whole weeks for a month", () => {
    const weeks = monthGrid("2026-12-07");
    expect(weeks[0]![0]).toBe("2026-11-29");
    expect(weeks.flat()).toContain("2026-12-31");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
    expect(monthGrid("2026-12-07", 1)[0]![0]).toBe("2026-11-30");
  });

  it("formats with the year only when it isn't this year", () => {
    const today = new Date(2026, 11, 7);
    expect(formatDate("2026-12-08", "en-US", today)).toBe("Tue, Dec 8");
    expect(formatDate("2027-01-04", "en-US", today)).toBe("Mon, Jan 4, 2027");
  });

  it("reads times the way people type them", () => {
    expect(parseTime("9")).toBe("09:00");
    expect(parseTime("930")).toBe("09:30");
    expect(parseTime("9:30 pm")).toBe("21:30");
    expect(parseTime("12a")).toBe("00:00");
    expect(parseTime("12:15 PM")).toBe("12:15");
    expect(parseTime("21.05")).toBe("21:05");
    expect(parseTime("25:00")).toBeNull();
    expect(parseTime("13pm")).toBeNull();
    expect(parseTime("soon")).toBeNull();
  });

  it("formats and moves times", () => {
    expect(formatTime("00:05")).toBe("12:05 AM");
    expect(formatTime("13:30")).toBe("1:30 PM");
    expect(formatTime("13:30", false)).toBe("13:30");
    expect(addMinutes("23:50", 15)).toBe("00:05");
    expect(addMinutes("00:05", -15)).toBe("23:50");
  });

  it("reads strict HH:MM once, for every time helper", () => {
    expect(splitTime("09:30")).toEqual([9, 30]);
    expect(splitTime(" 21:30:00 ")).toEqual([21, 30]);
    expect(splitTime("9am")).toBeNull();
    expect(splitTime("24:00")).toBeNull();
    expect(splitTime(undefined)).toBeNull();
  });

  it("writes a length of time as a clock", () => {
    expect(formatLength(0)).toBe("0:00");
    expect(formatLength(42)).toBe("0:42");
    expect(formatLength(754.4)).toBe("12:34");
    expect(formatLength(3725)).toBe("1:02:05");
    expect(formatLength(-5)).toBe("0:00");
  });
});
