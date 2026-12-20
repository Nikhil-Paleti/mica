// Where blocks of time sit in a day column: side by side where they overlap.

/** A span of one day in minutes from midnight: 9:30 to 10:15 is 570 to 615. */
export interface MinuteSpan {
  start: number;
  end: number;
}

/** A block's place across its column: the `column`th of `columns` equal lanes. */
export interface BlockLane {
  column: number;
  columns: number;
}

/**
 * Lays out one day's blocks so overlapping ones sit side by side: each gets
 * the first lane free at its start, and every block in a run of overlaps
 * shares that run's lane count, so their widths match. Blocks shorter than
 * `minLength` minutes count as that long, since they are drawn that tall.
 * Returns each item's lane, in the order of `items`.
 */
export function layoutTimeBlocks<T>(
  items: readonly T[],
  span: (item: T) => MinuteSpan,
  minLength = 15,
): BlockLane[] {
  const spans = items.map((item, index) => {
    const { start, end } = span(item);
    return { index, start, end: Math.max(end, start + minLength) };
  });
  // Earlier first; at the same start the longer one takes the left lane.
  const order = [...spans].sort((a, b) => a.start - b.start || b.end - a.end);
  const lanes: BlockLane[] = items.map(() => ({ column: 0, columns: 1 }));

  let run: typeof spans = [];
  let laneEnds: number[] = [];
  let runEnd = -Infinity;
  const close = () => {
    for (const s of run) lanes[s.index]!.columns = laneEnds.length;
    run = [];
    laneEnds = [];
  };
  for (const s of order) {
    if (s.start >= runEnd) close();
    let column = laneEnds.findIndex((end) => end <= s.start);
    if (column < 0) column = laneEnds.push(s.end) - 1;
    else laneEnds[column] = s.end;
    lanes[s.index]!.column = column;
    run.push(s);
    runEnd = run.length === 1 ? s.end : Math.max(runEnd, s.end);
  }
  close();
  return lanes;
}

/** "HH:MM" as minutes from midnight: "09:30" is 570. */
export const toMinutes = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

/** Minutes from midnight as "HH:MM", within the day: 570 is "09:30". */
export const fromMinutes = (minutes: number): string => {
  const m = Math.max(0, Math.min(Math.round(minutes), 24 * 60 - 1));
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
