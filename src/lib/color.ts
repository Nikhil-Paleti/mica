// Label colors: the nine hues in tokens.css, usable by name.

export const labelHues = [
  "gray",
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "blue",
  "purple",
  "pink",
] as const;

export type LabelHue = (typeof labelHues)[number];

/** A hue name becomes its token; anything else passes through as CSS. */
export function colorValue(color: string | undefined): string | undefined {
  return color && (labelHues as readonly string[]).includes(color)
    ? `var(--mica-label-${color})`
    : color;
}
