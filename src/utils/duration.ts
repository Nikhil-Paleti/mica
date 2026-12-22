// Lengths of time in whole minutes: reading what people type ("1h 30m",
// "90", "1.5h", "1:30", "2d") and writing it back short ("1h 30m").

export interface DurationOptions {
  /**
   * Minutes in a "d". Leave it out and days aren't used: "2d" can't be read
   * and 40 hours is written "40h". Set it (often 480, an 8-hour work day) to
   * read and write days.
   */
  dayMinutes?: number;
  /**
   * The unit letters, for another language: `{ day: "T", hour: "Std" }`.
   * Each one left out stays English ("d", "h", "m"). Reading accepts these
   * and the English ones.
   */
  units?: Partial<DurationUnits>;
}

/** The short unit after each number in a written length. */
export interface DurationUnits {
  day: string;
  hour: string;
  minute: string;
}

const units: Record<string, "d" | "h" | "m"> = {
  d: "d",
  day: "d",
  days: "d",
  h: "h",
  hr: "h",
  hrs: "h",
  hour: "h",
  hours: "h",
  m: "m",
  min: "m",
  mins: "m",
  minute: "m",
  minutes: "m",
};

/**
 * Minutes from what someone typed, or null if it can't be read. A bare
 * number is minutes ("90"), and so is one that ends the text after hours
 * ("1h30"). "1:30" is hours and minutes, and units can be mixed and spaced
 * ("1 h 30 min", "1.5h", "2d 4h"). Negative and empty text read as null.
 */
export function parseDuration(
  text: string,
  { dayMinutes, units: own }: DurationOptions = {},
): number | null {
  const s = text.trim().toLowerCase();
  if (!s) return null;
  const clock = /^(\d+):([0-5]\d)$/.exec(s);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  if (/^\d+(\.\d+)?$/.test(s)) return Math.round(Number(s));
  const part = /(\d+(?:\.\d+)?)\s*([^\d\s.,:]+)\s*/uy;
  let total = 0;
  let at = 0;
  let last: "d" | "h" | "m" | undefined;
  while (at < s.length) {
    part.lastIndex = at;
    const match = part.exec(s);
    if (!match) {
      const minutes = s.slice(at);
      if (last !== "h" || !/^[0-5]?\d$/.test(minutes)) return null;
      total += Number(minutes);
      break;
    }
    const word = match[2]!;
    const unit =
      units[word] ??
      (own?.day?.toLowerCase() === word
        ? "d"
        : own?.hour?.toLowerCase() === word
          ? "h"
          : own?.minute?.toLowerCase() === word
            ? "m"
            : undefined);
    if (!unit) return null;
    last = unit;
    const n = Number(match[1]);
    if (unit === "d") {
      if (!dayMinutes) return null;
      total += n * dayMinutes;
    } else total += unit === "h" ? n * 60 : n;
    at = part.lastIndex;
  }
  return Math.round(total);
}

/**
 * Minutes written short: "45m", "2h", "1h 30m", or with `dayMinutes`
 * "1d 2h". Negative values get a minus sign ("−2h"). 0 is "0m".
 */
export function formatDuration(
  minutes: number,
  { dayMinutes, units: own }: DurationOptions = {},
): string {
  const d = own?.day ?? "d";
  const h = own?.hour ?? "h";
  const m = own?.minute ?? "m";
  const sign = minutes < 0 ? "−" : "";
  let rest = Math.round(Math.abs(minutes));
  if (rest === 0) return `0${m}`;
  const parts: string[] = [];
  if (dayMinutes && rest >= dayMinutes) {
    parts.push(`${Math.floor(rest / dayMinutes)}${d}`);
    rest %= dayMinutes;
  }
  if (rest >= 60) {
    parts.push(`${Math.floor(rest / 60)}${h}`);
    rest %= 60;
  }
  if (rest) parts.push(`${rest}${m}`);
  return sign + parts.join(" ");
}
