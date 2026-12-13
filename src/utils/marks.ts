// Marks for text fields that colour parts of what's typed (tags, mentions,
// dates, priorities). Apps say what to mark; mica only draws it.

export interface TextMark {
  /** [start, end) in the field's value. */
  start: number;
  end: number;
  /** A label hue or any CSS color. Default the accent. */
  color?: string;
  /** Written to data-kind, so an app can style or test a kind of mark. */
  kind?: string;
}

export interface TextPattern {
  /** What to mark. Every match is marked; the g flag is added if missing. */
  pattern: RegExp;
  color?: string;
  kind?: string;
}

/** Marks for every match of each pattern, in order, with overlaps dropped. */
export function findMarks(text: string, patterns: TextPattern[]): TextMark[] {
  const marks: TextMark[] = [];
  for (const { pattern, color, kind } of patterns) {
    const flags = pattern.flags.includes("g")
      ? pattern.flags
      : pattern.flags + "g";
    for (const found of text.matchAll(new RegExp(pattern.source, flags))) {
      if (!found[0]) continue;
      const start = found.index;
      marks.push({ start, end: start + found[0].length, color, kind });
    }
  }
  return tidyMarks(text, marks);
}

/** Sorted, clamped to the text, empty and overlapping marks dropped (the earlier one wins). */
export function tidyMarks(text: string, marks: TextMark[]): TextMark[] {
  const out: TextMark[] = [];
  let at = 0;
  for (const mark of [...marks].sort((a, b) => a.start - b.start)) {
    const start = Math.max(mark.start, 0);
    const end = Math.min(mark.end, text.length);
    if (end <= start || start < at) continue;
    out.push({ ...mark, start, end });
    at = end;
  }
  return out;
}

/** The text cut into runs, each with the mark it falls in, if any. */
export function splitMarks(
  text: string,
  marks: TextMark[],
): { text: string; mark?: TextMark }[] {
  const out: { text: string; mark?: TextMark }[] = [];
  let at = 0;
  for (const mark of tidyMarks(text, marks)) {
    if (mark.start > at) out.push({ text: text.slice(at, mark.start) });
    out.push({ text: text.slice(mark.start, mark.end), mark });
    at = mark.end;
  }
  if (at < text.length) out.push({ text: text.slice(at) });
  return out;
}
