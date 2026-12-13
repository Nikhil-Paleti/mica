// Plain calendar dates as "YYYY-MM-DD" strings and times as "HH:MM",
// in local time. No time zones: a due date is a day, not an instant.

import { dateTimeFormat } from "./locale";

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromISODate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return toISODate(date) === iso ? date : null;
}

export function addDays(iso: string, days: number): string {
  const date = fromISODate(iso)!;
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

/** Same day of month in another month, clamped to its last day. */
export function addMonths(iso: string, months: number): string {
  const date = fromISODate(iso)!;
  const day = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + months);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(day, last));
  return toISODate(date);
}

/** The weeks of `iso`'s month, each 7 dates, padded with the days around it. */
export function monthGrid(iso: string, weekStart = 0): string[][] {
  const first = fromISODate(iso)!;
  first.setDate(1);
  const lead = (first.getDay() - weekStart + 7) % 7;
  let day = addDays(toISODate(first), -lead);
  const month = first.getMonth();
  const weeks: string[][] = [];
  do {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(day);
      day = addDays(day, 1);
    }
    weeks.push(week);
  } while (fromISODate(day)!.getMonth() === month);
  return weeks;
}

/** "Mon, Dec 8", with the year when it isn't this year. */
export function formatDate(
  iso: string,
  locale?: string,
  today = new Date(),
): string {
  const date = fromISODate(iso);
  if (!date) return iso;
  return date.toLocaleDateString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: date.getFullYear() === today.getFullYear() ? undefined : "numeric",
  });
}

/**
 * "HH:MM" (or "HH:MM:SS") as [hour, minute], or null for anything else,
 * e.g. "", "9am" or "25:00". The one strict reader the time helpers and
 * TimeField share; `parseTime` is the lenient one for what people type.
 */
export function splitTime(hhmm: string | undefined): [number, number] | null {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?$/.exec(hhmm?.trim() ?? "");
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h > 23 || m > 59 ? null : [h, m];
}

/**
 * Reads what people type for a time: "9", "930", "9:30", "9.30 pm",
 * "21:30", "12a". Returns "HH:MM" (24-hour) or null.
 */
export function parseTime(text: string): string | null {
  const m = /^\s*(\d{1,2})(?:[:.h]?(\d{2}))?\s*([ap])?\.?\s*m?\.?\s*$/i.exec(
    text,
  );
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = m[2] ? Number(m[2]) : 0;
  const half = m[3]?.toLowerCase();
  if (minute > 59) return null;
  if (half) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (half === "p" ? 12 : 0);
  } else if (hour > 23) {
    return null;
  }
  return `${pad(hour)}:${pad(minute)}`;
}

/**
 * "9:30 AM" or "09:30". With a locale, written its way on the same clock
 * (German, for one, writes "9:30 PM" with `hour12` and "21:30" without).
 */
export function formatTime(
  hhmm: string,
  hour12 = true,
  locale?: string,
): string {
  const [h, m] = splitTime(hhmm) ?? [0, 0];
  if (locale !== undefined) {
    return dateTimeFormat(locale, {
      hour: hour12 ? "numeric" : "2-digit",
      minute: "2-digit",
      hourCycle: hour12 ? "h12" : "h23",
    }).format(new Date(2000, 0, 1, h, m));
  }
  if (!hour12) return `${pad(h)}:${pad(m)}`;
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? "AM" : "PM"}`;
}

/** Move a time by `minutes`, wrapping around midnight. */
export function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = splitTime(hhmm) ?? [0, 0];
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/**
 * A length of time on a clock face: 42 → "0:42", 754 → "12:34",
 * 3725 → "1:02:05". Takes seconds, rounded; below zero reads "0:00".
 */
export function formatLength(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
