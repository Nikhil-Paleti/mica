// Internal: what YearGrid, HistoryStrip and MonthGrid share. How a day's
// level is read and drawn, how a day is named for screen readers, where the
// weeks start, and moving between days with the keyboard. Each grid lays
// its days out its own way on top. Only the types are exported from mica.

import { addDays, fromISODate } from "../utils/dates";
import { formatNumber } from "../utils/locale";

/**
 * How much happened on a day: a number from 0 (nothing) to 1 (all of it),
 * drawn empty, then a light fill that deepens with the number, then full.
 * `"rest"` is a day left out on purpose, drawn hatched. `null` is a day that
 * doesn't count (nothing was expected), drawn with no fill.
 */
export type DayLevel = number | "rest" | null;

/**
 * The words calendars used before levels.
 * @deprecated Return a `DayLevel`: empty is 0, some is 0.5, done is 1,
 * skipped is "rest", off is null. These words go in 0.14.
 */
export type DayWord = "empty" | "some" | "done" | "skipped" | "off";

/** A day as `describeDay` gets it. */
export interface GridDay {
  /** "YYYY-MM-DD". */
  date: string;
  /** Its level, after any old word was mapped onto one. */
  level: DayLevel;
  /** Whether it is today. */
  today: boolean;
}

/** The first day of a week: 0 Sunday, 1 Monday, up to 6 Saturday. */
export type WeekStart = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const WORD_LEVELS: Record<DayWord, DayLevel> = {
  empty: 0,
  some: 0.5,
  done: 1,
  skipped: "rest",
  off: null,
};

/** Spoken words for the old day words, kept while apps still return them. */
const WORD_TEXT: Record<DayWord, string> = {
  empty: "not done",
  some: "partly done",
  done: "done",
  skipped: "skipped",
  off: "nothing due",
};

const isWord = (value: unknown): value is DayWord =>
  typeof value === "string" && value in WORD_LEVELS;

/** A day's level, from a level or an old day word. */
export function levelOf(value: DayLevel | DayWord | undefined): DayLevel {
  if (value === undefined) return null;
  if (isWord(value)) return WORD_LEVELS[value];
  if (value === "rest" || value === null) return value;
  return Math.min(1, Math.max(0, value));
}

/** The old word for a level, for a deprecated `describe(date, state)`. */
export function wordOf(level: DayLevel): DayWord {
  if (level === null) return "off";
  if (level === "rest") return "skipped";
  if (level <= 0) return "empty";
  return level >= 1 ? "done" : "some";
}

/**
 * The class a cell is drawn with, and its fill. The class names are the old
 * words, so a grid's CSS stays as it was; `--level` deepens a partial fill.
 */
export function cellOf(level: DayLevel): { kind: DayWord; level?: number } {
  const kind = wordOf(level);
  return kind === "some" ? { kind, level: level as number } : { kind };
}

/**
 * The words YearGrid, HistoryStrip and MonthGrid say about a day, in a
 * day's default name ("Today, Mon, Dec 7: 50%"). Pass any in `labels`.
 */
export interface DayLabels {
  /** Today's name, from its date ("Mon, Dec 7"). */
  today: (date: string) => string;
  /** A day at level 0. */
  nothing: string;
  /** A day at level 1. */
  full: string;
  /** A "rest" day. */
  rest: string;
  /** A day that doesn't count (null). */
  notCounted: string;
}

/** The English words for a day. */
export const dayLabels: DayLabels = {
  today: (date) => `Today, ${date}`,
  nothing: "nothing",
  full: "full",
  rest: "rest",
  notCounted: "not counted",
};

/** Neutral words for a level; a part is a percent, in `locale` if given. */
export function levelText(
  level: DayLevel,
  labels: DayLabels = dayLabels,
  locale?: string,
): string {
  if (level === null) return labels.notCounted;
  if (level === "rest") return labels.rest;
  if (level <= 0) return labels.nothing;
  if (level >= 1) return labels.full;
  return locale === undefined
    ? `${Math.round(level * 100)}%`
    : formatNumber(level, locale, {
        style: "percent",
        maximumFractionDigits: 0,
      });
}

export interface NameOptions {
  locale?: string;
  /** The day words, English by default. */
  labels?: DayLabels;
  /** Write the year ("Mon, Dec 7, 2026"). */
  year?: boolean;
  /** Name today with `labels.today` ("Today, Mon, Dec 7"). */
  sayToday?: boolean;
  /** The app's own words for a day. */
  describeDay?: (day: GridDay) => string;
  /** @deprecated The old callback with the old words. */
  describe?: (date: string, state: DayWord) => string;
}

/**
 * A day's name for screen readers and its tooltip: the app's `describeDay`,
 * else its old `describe`, else the date and the level's words. A day an app
 * gave as an old word keeps that word's old text ("not done").
 */
export function dayName(
  date: string,
  given: DayLevel | DayWord | undefined,
  today: string,
  options: NameOptions,
): string {
  const level = levelOf(given);
  if (options.describeDay) {
    return options.describeDay({ date, level, today: date === today });
  }
  if (options.describe) return options.describe(date, wordOf(level));
  const when = fromISODate(date)!.toLocaleDateString(options.locale, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(options.year ? { year: "numeric" } : {}),
  });
  const labels = options.labels ?? dayLabels;
  const words = isWord(given)
    ? WORD_TEXT[given]
    : levelText(level, labels, options.locale);
  const named = options.sayToday && date === today ? labels.today(when) : when;
  return `${named}: ${words}`;
}

/** The first day of the week `weeks - 1` weeks before the one `last` is in. */
export function firstOfWeeks(
  last: string,
  weeks: number,
  weekStart: number,
): string {
  const lead = (fromISODate(last)!.getDay() - weekStart + 7) % 7;
  return addDays(last, -lead - 7 * (weeks - 1));
}

/**
 * Moving between a grid's days with the keyboard. One day is in the tab
 * order (`current`); the arrows move a day or a week, Home and End go to the
 * first and last day that can be reached.
 */
export class DayNav {
  /** The day last moved to or pressed. */
  focused = $state<string | undefined>();
  readonly #range: () => readonly [string, string] | undefined;
  readonly #home: () => string;
  readonly #root: () => HTMLElement | undefined;
  readonly #steps: Record<string, number>;

  constructor(options: {
    /** First and last day that can be reached, or none. */
    range: () => readonly [string, string] | undefined;
    /** Where focus starts when nothing was focused (today). */
    home: () => string;
    /** The element holding the days, each with `data-date`. */
    root: () => HTMLElement | undefined;
    /** Weeks run down columns (YearGrid): left and right move a week. */
    weeksAcross?: boolean;
  }) {
    this.#range = options.range;
    this.#home = options.home;
    this.#root = options.root;
    const [across, down] = options.weeksAcross ? [7, 1] : [1, 7];
    this.#steps = {
      ArrowLeft: -across,
      ArrowRight: across,
      ArrowUp: -down,
      ArrowDown: down,
    };
  }

  #within(date: string | undefined): date is string {
    const range = this.#range();
    return !!date && !!range && date >= range[0] && date <= range[1];
  }

  /** The day in the tab order. */
  current = $derived.by(() => {
    if (this.#within(this.focused)) return this.focused;
    const home = this.#home();
    return this.#within(home) ? home : this.#range()?.[0];
  });

  /** Moves focus to a day, kept inside the range. */
  move(to: string) {
    const range = this.#range();
    if (!range) return;
    const next = to < range[0] ? range[0] : to > range[1] ? range[1] : to;
    this.focused = next;
    queueMicrotask(() =>
      this.#root()
        ?.querySelector<HTMLElement>(`[data-date="${next}"]`)
        ?.focus(),
    );
  }

  /** Arrow keys, Home and End on the day `from`. */
  keydown(event: KeyboardEvent, from: string) {
    const range = this.#range();
    if (event.key in this.#steps) {
      this.move(addDays(from, this.#steps[event.key]!));
    } else if (event.key === "Home" && range) this.move(range[0]);
    else if (event.key === "End" && range) this.move(range[1]);
    else return;
    event.preventDefault();
  }
}
