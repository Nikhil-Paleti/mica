import { getContext, setContext, type Snippet } from "svelte";

/** One column of a `ListColumns` list. */
export interface ListColumn {
  /** Names the column; `ColumnRow`'s `cell` snippet gets the column to draw. */
  id: string;
  /** The header's text. Leave it out for a narrow column of icons. */
  label?: string;
  /** Draws the header cell in place of `label`, for a header that is more than words, like month names over a strip of days. The header is hidden from screen readers, so the rows must say the same. */
  head?: Snippet;
  /**
   * The column's grid track, a fixed size: "64px", "8rem", or "content" to
   * fit its widest cell and header, measured as rows come and go. Give one to
   * every column but the main one. Each row is a grid of its own, so a column
   * left at `auto` sizes to each row's content and stops lining up with the
   * header and the other rows. The main column takes the rest of the row.
   */
  width?: string;
  /** With `width: "content"`, the most it grows to, any CSS length: "12rem". Longer cells end in an ellipsis. */
  maxWidth?: string;
  /** Where the cell's content sits. Default start. */
  align?: "start" | "center" | "end";
  /** Hidden while the list is narrower than this, in px: the less important a column, the higher. */
  hideBelow?: number;
  /** The column with the row's text, which opens the row. One per list; default the first column with no width. */
  main?: boolean;
}

const KEY = Symbol("mica-list-columns");

/** What a ListColumns list tells its rows. */
export interface ColumnsState {
  /** The columns shown at the list's current width, in order. */
  readonly visible: ListColumn[];
  /** The id of the main column. */
  readonly main: string | undefined;
  /** The CSS grid-template-columns every row uses. */
  readonly template: string;
}

export const setColumns = (state: ColumnsState): ColumnsState =>
  setContext(KEY, state);

export const getColumns = (): ColumnsState | undefined => getContext(KEY);
