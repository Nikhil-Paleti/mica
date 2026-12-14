// Internal: the tree keys TreeRow and ColumnRow share.

/**
 * Right unfolds a folded row, left folds an open one or, on a row that is
 * already folded, goes to its parent. Returns whether it used the key.
 */
export function treeKey(
  event: KeyboardEvent,
  row: {
    expanded: boolean | undefined;
    depth: number;
    set: (expanded: boolean) => void;
    onparent?: () => void;
  },
): boolean {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
    return false;
  if (event.key === "ArrowRight" && row.expanded === false) row.set(true);
  else if (event.key === "ArrowLeft" && row.expanded === true) row.set(false);
  else if (event.key === "ArrowLeft" && row.depth > 0 && row.onparent)
    row.onparent();
  else return false;
  event.preventDefault();
  return true;
}
