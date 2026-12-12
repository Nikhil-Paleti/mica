// How long ago (or until) an instant, said short: "now", "5m ago", "3h ago",
// "2d ago", "in 4h". Past a week it gives the date instead ("Dec 8"), since
// "23d ago" makes people count. Instants are Dates, epoch milliseconds or
// ISO strings; unlike `dates.ts`, these carry a time and a zone.

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export type Instant = Date | number | string;

export function toInstant(value: Instant): Date | null {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "now", "5m ago", "3h ago", "6d ago", "in 2h"; a date ("Dec 8") past a week. */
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
  if (span < MINUTE) return "now";
  if (span >= 7 * DAY) {
    return date.toLocaleDateString(locale, {
      month: "short",
      day: "numeric",
      year: date.getFullYear() === from.getFullYear() ? undefined : "numeric",
    });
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
