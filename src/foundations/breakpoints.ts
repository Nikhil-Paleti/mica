/**
 * Screen-width breakpoints. CSS variables can't be used inside @media, so
 * these live here for JS (matchMedia, Svelte) and are written out in the
 * guidelines for stylesheets. Widths are min-widths in px.
 */
export const breakpoints = {
  /** Phones end here: below this, one column and an overlaid sidebar. */
  sm: 640,
  /** Tablets and narrow windows: sidebar can dock. */
  md: 900,
  /** Wide screens: room for a second Panel beside the page. */
  lg: 1200,
  /** Very wide screens: room for more columns, or for lists side by side. */
  xl: 1400,
} as const;

export type Breakpoint = keyof typeof breakpoints;

/** Media query for a breakpoint and up, e.g. media("md"). */
export const media = (name: Breakpoint): string =>
  `(min-width: ${breakpoints[name]}px)`;
