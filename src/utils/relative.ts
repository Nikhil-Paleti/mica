// How long ago (or until) an instant, said short: "now", "5m ago", "3h ago",
// "2d ago", "in 4h". Past a week it gives the date instead ("Dec 8"), since
// "23d ago" makes people count. Instants are Dates, epoch milliseconds or
// ISO strings; unlike `dates.ts`, these carry a time and a zone. Given a
// locale, the words come from Intl ("vor 5 Min." in German); without one
// they stay the short English above.

import { relativeTimeFormat } from "./locale";

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type Instant = Date | number | string;

export function toInstant(value: Instant): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * "now", "5m ago", "3h ago", "6d ago", "in 2h"; a date ("Dec 8") past a
 * week. With a locale, said in it the same short way ("vor 5 m", "jetzt").
 */
export function formatRelative(
  value: Instant,
  now: Instant = Date.now(),
  locale?: string,
): string {
  const date = toInstant(value);
  const from = toInstant(now);
  if (!date || !from) return String(value);
  const diff = from.getTime() - date.getTime();
  const span = Math.abs(diff);
  if (span < MINUTE) {
    return locale === undefined
      ? "now"
      : relativeTimeFormat(locale, { numeric: "auto" }).format(0, "second");
  }
  if (span >= 7 * DAY) {
    return date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: date.getFullYear() === from.getFullYear() ? undefined : "numeric",
    });
  }
  if (locale !== undefined) {
    const [count, unit] =
      span < HOUR
        ? [Math.floor(span / MINUTE), "minute" as const]
        : span < DAY
          ? [Math.floor(span / HOUR), "hour" as const]
          : [Math.floor(span / DAY), "day" as const];
    return relativeTimeFormat(locale, { style: "narrow" }).format(
      diff > 0 ? -count : count,
      unit,
    );
  }
  const amount =
    span < HOUR
      ? `${Math.floor(span / MINUTE)}m`
      : span < DAY
        ? `${Math.floor(span / HOUR)}h`
        : `${Math.floor(span / DAY)}d`;
  return diff > 0 ? `${amount} ago` : `in ${amount}`;
}

/** The full date and time, for a tooltip: "Sat, Dec 12, 2026, 10:40 AM". */
export function formatInstant(value: Instant, locale?: string): string {
  const date = toInstant(value);
  if (!date) return String(value);
  return date.toLocaleString(locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
