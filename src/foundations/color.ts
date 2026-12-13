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

/** State colors, usable by name wherever a component takes a color. They mean
 * state only: ok is done, warn needs a look, danger is wrong or urgent, info
 * is moving or waiting on someone. */
export const stateTones = ["ok", "warn", "danger", "info"] as const;

export type StateTone = (typeof stateTones)[number];

function isTone(color: string): color is StateTone {
  return (stateTones as readonly string[]).includes(color);
}

/** A hue or state name becomes its token; anything else passes through as CSS. */
export function colorValue(color: string | undefined): string | undefined {
  if (!color) return color;
  if (isTone(color)) return `var(--mica-${color}-solid)`;
  return (labelHues as readonly string[]).includes(color)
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
 * A hue or state name gives its token shades, checked for contrast in light
 * and dark.
 * Any other CSS color gets shades mixed from it; those aren't checked, so
 * prefer a hue name where the text matters.
 */
export function colorShades(color: string): ColorShades {
  if (isTone(color)) {
    return {
      fill: `var(--mica-${color}-solid)`,
      soft: `var(--mica-${color}-soft)`,
      text: `var(--mica-${color}-text)`,
      on: `var(--mica-on-${color})`,
    };
  }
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

/**
 * The four app-accent properties for a color, as a style string: put it on
 * the root element (or any wrapper) to give an app its own accent.
 * `appAccent("teal")`, or any CSS color (mixed, not contrast-checked).
 */
export function appAccent(color: string): string {
  const s = colorShades(color);
  return [
    `--mica-app-accent: ${s.fill}`,
    `--mica-app-accent-soft: ${s.soft}`,
    `--mica-app-accent-text: ${s.text}`,
    `--mica-on-app-accent: ${s.on}`,
  ].join("; ");
}
