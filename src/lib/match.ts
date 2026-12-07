// Filtering for the combobox and command palette: every letter of the
// query must appear in order. Matches at the start, at word starts and in
// runs score higher, so "nt" finds "New task" before "Rename tag".

export interface Match {
  score: number;
  /** [start, end) ranges of matched characters, for highlighting. */
  ranges: [number, number][];
}

const isWordStart = (text: string, i: number) =>
  i === 0 ||
  /[\s\-_/.:]/.test(text[i - 1]!) ||
  (/[a-z]/.test(text[i - 1]!) && /[A-Z]/.test(text[i]!));

/** How well `query` matches `text`, or null. An empty query matches everything with score 0. */
export function match(query: string, text: string): Match | null {
  const q = query.trim().toLowerCase();
  if (!q) return { score: 0, ranges: [] };
  const lower = text.toLowerCase();

  // A plain substring wins outright, best at a word start.
  const at = lower.indexOf(q);
  if (at >= 0) {
    return {
      score:
        1000 - at + (isWordStart(text, at) ? 200 : 0) + (at === 0 ? 300 : 0),
      ranges: [[at, at + q.length]],
    };
  }

  let score = 0;
  let from = 0;
  let last = -2;
  const ranges: [number, number][] = [];
  for (const ch of q) {
    if (ch === " ") continue;
    // Prefer the next word start that has this letter, else the next letter.
    let i = -1;
    for (let k = from; k < lower.length; k++) {
      if (lower[k] === ch && isWordStart(text, k)) {
        i = k;
        break;
      }
    }
    const plain = lower.indexOf(ch, from);
    if (plain < 0) return null;
    if (i < 0 || (plain === last + 1 && plain < i)) i = plain;
    score += i === last + 1 ? 15 : isWordStart(text, i) ? 10 : 1;
    if (i === last + 1 && ranges.length) ranges[ranges.length - 1]![1] = i + 1;
    else ranges.push([i, i + 1]);
    last = i;
    from = i + 1;
  }
  return { score: score - text.length * 0.1, ranges };
}

/** Items that match, best first; ties keep their order. */
export function rank<T>(
  items: T[],
  query: string,
  text: (item: T) => string,
): { item: T; match: Match }[] {
  return items
    .map((item, index) => ({ item, index, match: match(query, text(item)) }))
    .filter((r): r is { item: T; index: number; match: Match } => !!r.match)
    .sort((a, b) => b.match.score - a.match.score || a.index - b.index)
    .map(({ item, match }) => ({ item, match }));
}
