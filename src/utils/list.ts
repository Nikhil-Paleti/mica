// Keyboard movement through a list of options or menu items. No mica
// component uses these any more, so they are deprecated and go in 0.14.

type IsDisabled = (index: number) => boolean;

/**
 * The next enabled index from `from` in direction `dir`, wrapping around.
 * Use `from = -1` to find the first enabled item. Returns -1 if none.
 * @deprecated Unused by mica; goes in 0.14. Copy it into your app if you need it.
 */
export function step(
  count: number,
  from: number,
  dir: 1 | -1,
  disabled: IsDisabled = () => false,
): number {
  if (count === 0) return -1;
  let index = from;
  for (let tries = 0; tries < count; tries++) {
    index = (((index + dir) % count) + count) % count;
    if (!disabled(index)) return index;
  }
  return -1;
}

/**
 * The first or last enabled index, or -1.
 * @deprecated Unused by mica; goes in 0.14. Copy it into your app if you need it.
 */
export function edge(
  count: number,
  which: "first" | "last",
  disabled: IsDisabled = () => false,
): number {
  return which === "first"
    ? step(count, -1, 1, disabled)
    : step(count, count, -1, disabled);
}

/**
 * Typeahead: the first enabled label after `from` that starts with `query`
 * (case-insensitive), wrapping around. Returns -1 if none.
 * @deprecated Unused by mica; goes in 0.14. Copy it into your app if you need it.
 */
export function typeahead(
  labels: string[],
  query: string,
  from: number,
  disabled: IsDisabled = () => false,
): number {
  const q = query.toLowerCase();
  if (!q) return -1;
  for (let offset = 1; offset <= labels.length; offset++) {
    const index = (from + offset) % labels.length;
    if (!disabled(index) && labels[index]?.toLowerCase().startsWith(q)) {
      return index;
    }
  }
  return -1;
}
