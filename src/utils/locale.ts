// Words and formats for other languages. Each component takes a `labels`
// object (any of its words, merged over the English ones) and, where it shows
// dates, numbers or counts, a `locale`. These helpers do the merging and keep
// one Intl formatter per locale and options, since making them is slow.

/** `defaults` with every key `labels` gives in place of the English one. */
export function withLabels<T extends object>(
  defaults: T,
  labels: Partial<T> | undefined,
): T {
  if (!labels) return defaults;
  const merged = { ...defaults };
  for (const key of Object.keys(labels) as (keyof T)[]) {
    const value = labels[key];
    if (value !== undefined) merged[key] = value as T[keyof T];
  }
  return merged;
}

/** A word in each plural form a language needs; `other` is the fallback. */
export type PluralForms<T = string> = Partial<
  Record<Intl.LDMLPluralRule, T>
> & { other: T };

const cache = new Map<string, unknown>();

function cached<T>(
  kind: string,
  locale: string | undefined,
  options: object | undefined,
  make: () => T,
): T {
  const key = `${kind}|${locale ?? ""}|${options ? JSON.stringify(options) : ""}`;
  let found = cache.get(key) as T | undefined;
  if (!found) {
    found = make();
    cache.set(key, found);
  }
  return found;
}

export const numberFormat = (
  locale?: string,
  options?: Intl.NumberFormatOptions,
): Intl.NumberFormat =>
  cached(
    "number",
    locale,
    options,
    () => new Intl.NumberFormat(locale, options),
  );

export const dateTimeFormat = (
  locale?: string,
  options?: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat =>
  cached(
    "date",
    locale,
    options,
    () => new Intl.DateTimeFormat(locale, options),
  );

export const relativeTimeFormat = (
  locale?: string,
  options?: Intl.RelativeTimeFormatOptions,
): Intl.RelativeTimeFormat =>
  cached(
    "relative",
    locale,
    options,
    () => new Intl.RelativeTimeFormat(locale, options),
  );

export const listFormat = (
  locale?: string,
  options?: Intl.ListFormatOptions,
): Intl.ListFormat =>
  cached("list", locale, options, () => new Intl.ListFormat(locale, options));

export const pluralRules = (
  locale?: string,
  options?: Intl.PluralRulesOptions,
): Intl.PluralRules =>
  cached(
    "plural",
    locale,
    options,
    () => new Intl.PluralRules(locale, options),
  );

/**
 * The form of `forms` that `count` takes in `locale`: `plural(1, { one:
 * "post", other: "posts" })` is "post". With no locale the rules are
 * English, to match the English words a component has by default.
 */
export function plural<T>(
  count: number,
  forms: PluralForms<T>,
  locale?: string,
): T {
  return forms[pluralRules(locale ?? "en").select(count)] ?? forms.other;
}

/**
 * A number as `locale` writes it ("1.234,5" in German). With no locale it
 * is `String(value)`, as the components wrote numbers before they took one.
 */
export function formatNumber(
  value: number,
  locale?: string,
  options?: Intl.NumberFormatOptions,
): string {
  return locale === undefined && !options
    ? String(value)
    : numberFormat(locale, options).format(value);
}
