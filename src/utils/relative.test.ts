import { describe, expect, it } from "vitest";
import { formatInstant, formatRelative, toInstant } from "./relative";

const now = new Date(2026, 11, 12, 10, 40);
const ago = (ms: number) => new Date(now.getTime() - ms);
const min = 60_000;
const hour = 60 * min;
const day = 24 * hour;

describe("formatRelative", () => {
  it("says now under a minute, either way", () => {
    expect(formatRelative(ago(20_000), now)).toBe("now");
    expect(formatRelative(ago(-20_000), now)).toBe("now");
  });

  it("counts whole minutes, hours and days", () => {
    expect(formatRelative(ago(5 * min + 50_000), now)).toBe("5m ago");
    expect(formatRelative(ago(59 * min), now)).toBe("59m ago");
    expect(formatRelative(ago(hour), now)).toBe("1h ago");
    expect(formatRelative(ago(3 * hour + 59 * min), now)).toBe("3h ago");
    expect(formatRelative(ago(day), now)).toBe("1d ago");
    expect(formatRelative(ago(6 * day), now)).toBe("6d ago");
  });

  it("says when something is ahead", () => {
    expect(formatRelative(ago(-2 * hour), now)).toBe("in 2h");
    expect(formatRelative(ago(-3 * day), now)).toBe("in 3d");
  });

  it("gives the date past a week, with the year only when it differs", () => {
    expect(formatRelative(new Date(2026, 11, 1), now, "en-US")).toBe("Dec 1");
    expect(formatRelative(new Date(2025, 10, 3), now, "en-US")).toBe(
      "Nov 3, 2025",
    );
  });

  it("takes epoch milliseconds and ISO strings, and passes bad values through", () => {
    expect(formatRelative(ago(2 * hour).getTime(), now)).toBe("2h ago");
    expect(formatRelative(ago(2 * hour).toISOString(), now)).toBe("2h ago");
    expect(formatRelative("soon", now)).toBe("soon");
    expect(toInstant("soon")).toBeNull();
  });
});

describe("formatInstant", () => {
  it("gives the full date and time", () => {
    expect(formatInstant(now, "en-US")).toBe("Sat, Dec 12, 2026, 10:40 AM");
  });
});
