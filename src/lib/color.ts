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

function isHue(color: string): color is LabelHue {
  return (labelHues as readonly string[]).includes(color);
}

/** The four shades of one color, ready to drop into style attributes. */
export type ColorShades = {
  /** The solid color: dots, fills, rings. */
  fill: string;
  /** A soft wash behind chips, selected rows and highlighted cards. */
  soft: string;
  /** Normal-size text in that color, readable on the page and on soft. */
  text: string;
  /** Icons, ticks and bold numbers drawn on fill. */
  on: string;
};

/**
 * A hue name gives its token shades, checked for contrast in light and dark.
 * Any other CSS color gets shades mixed from it; those aren't checked, so
 * prefer a hue name where the text matters.
 */
export function colorShades(color: string): ColorShades {
  if (isHue(color)) {
    return {
      fill: `var(--mica-label-${color})`,
      soft: `var(--mica-label-${color}-soft)`,
      text: `var(--mica-label-${color}-text)`,
      on: `var(--mica-on-label-${color})`,
    };
  }
  return {
    fill: color,
    soft: `color-mix(in srgb, ${color} 13%, transparent)`,
    text: `color-mix(in oklab, ${color} 65%, var(--mica-text))`,
    on: "#ffffff",
  };
}
