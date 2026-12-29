// swift/Palette.swift, mica's colors for Apple apps, from the web's own CSS:
// tokens.css and accents.css stay the one place a color is set. theme.mjs
// writes the file whenever it writes one of those, and a test fails when it
// doesn't match them.
const pair = /--mica-([\w-]+): light-dark\(#([0-9a-f]{6}), #([0-9a-f]{6})\);/g;
export const pairs = (css) =>
  Object.fromEntries(
    [...css.matchAll(pair)].map(([, name, light, dark]) => [
      name,
      { light, dark },
    ]),
  );

// Swift's names for the roles. docs/apple.md says what each is for.
const roles = {
  page: (c) => c.surface,
  sheet: (c) => ({
    light: c.surface.light,
    dark: c["surface-container-low"].dark,
  }),
  "text, .row": (c) => c["on-surface"], // a row is text at rowOpacity
  secondText: (c) => c["on-surface-variant"],
  line: (c) => c["outline-variant"],
  accent: (c) => c.primary,
  onAccent: (c) => c["on-primary"],
  selection: (c) => c["secondary-container"],
  onSelection: (c) => c["on-secondary-container"],
  // Apple's knob is white, which doesn't show on a dark theme's light accent.
  switchOn: (c) => ({ light: c.primary.light, dark: c.primary.light }),
  control: (c) => c.outline,
};
/** Each accent's name and colors, in an accents.css. */
export const accentPairs = (accents) =>
  accents
    .split(/(?=:root\[data-mica-accent=)/)
    .slice(1)
    .map((block) => [block.match(/"(\w+)"/)[1], pairs(block)]);

/** A list row's share of the text color, in percent, in a tokens.css. */
export const rowPercent = (tokens) =>
  tokens.match(
    /--mica-list-item-container: color-mix\(\s*in srgb,\s*var\(--mica-on-surface\) (\d+)%/,
  )[1];
const upper = (word) => word[0].toUpperCase() + word.slice(1);
const hex = ({ light, dark }) => `(0x${light}, 0x${dark})`;

/** The Swift file for some tokens.css and accents.css. */
export function palette(tokens, accents) {
  const fixed = pairs(tokens);
  const schemes = accentPairs(accents);
  const labels = Object.keys(fixed).filter((name) =>
    /^label-[a-z]+$/.test(name),
  );
  const byAccent = (role, indent) =>
    schemes.map(([name, c]) => `${indent}case .${name}: ${hex(role(c))}`);

  return [
    "// Written by ./dev.sh theme from tokens.css and accents.css; don't edit it by hand.",
    "",
    "/// mica's eight accents.",
    "public enum MicaAccent: String, CaseIterable, Sendable {",
    `  case ${schemes.map(([name]) => name).join(", ")}`,
    "",
    "  /// `MicaColor.accent` with Increase Contrast on.",
    "  var strong: (light: UInt32, dark: UInt32) {",
    "    switch self {",
    ...byAccent((c) => c["on-primary-container"], "    "),
    "    }",
    "  }",
    "}",
    "",
    "extension MicaColor {",
    `  static let rowOpacity: Float = ${rowPercent(tokens) / 100}`,
    "",
    "  func hex(_ accent: MicaAccent) -> (light: UInt32, dark: UInt32) {",
    "    switch self {",
    ...Object.entries(roles).flatMap(([name, role]) => [
      `    case .${name}:`,
      "      switch accent {",
      ...byAccent(role, "      "),
      "      }",
    ]),
    `    case .problem: ${hex(fixed.error)}`,
    ...labels.flatMap((label) => {
      const name = label.slice("label-".length);
      return [
        `    case .${name}: ${hex(fixed[label])}`,
        `    case .on${upper(name)}: ${hex(fixed[`on-${label}`])}`,
      ];
    }),
    "    }",
    "  }",
    "}",
    "",
  ].join("\n");
}
