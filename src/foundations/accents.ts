/** The ready-made accents in `mica/accents.css`, by name. */
export const accents = [
  "blue",
  "violet",
  "magenta",
  "red",
  "orange",
  "yellow",
  "green",
  "cyan",
] as const;

export type Accent = (typeof accents)[number];
