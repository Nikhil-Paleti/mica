// flutter/lib/src/palette.dart, mica's colors for Flutter apps, from the web's
// own CSS, as swift.mjs does for Apple apps.
import { accentPairs, pairs } from "./swift.mjs";

// Material's roles in Flutter's ColorScheme, by their names in tokens.css. The
// error roles are the same for every accent, so only tokens.css has them.
const roles = [
  "primary",
  "on-primary",
  "primary-container",
  "on-primary-container",
  "secondary",
  "on-secondary",
  "secondary-container",
  "on-secondary-container",
  "tertiary",
  "on-tertiary",
  "tertiary-container",
  "on-tertiary-container",
  "error",
  "on-error",
  "error-container",
  "on-error-container",
  "surface",
  "on-surface",
  "surface-dim",
  "surface-bright",
  "surface-container-lowest",
  "surface-container-low",
  "surface-container",
  "surface-container-high",
  "surface-container-highest",
  "on-surface-variant",
  "outline",
  "outline-variant",
  "inverse-surface",
  "on-inverse-surface",
  "inverse-primary",
];
const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase());
const color = (hex) => `Color(0xff${hex})`;

/** The Dart file for some tokens.css and accents.css. */
export function palette(tokens, accents) {
  const fixed = pairs(tokens);
  const scheme = (colors, brightness) => [
    "    ColorScheme(",
    `      brightness: Brightness.${brightness},`,
    ...roles.map((role) => {
      // Flutter's one name that isn't Material's.
      const name = role.replace("on-inverse-surface", "inverse-on-surface");
      return `      ${camel(role)}: ${color({ ...fixed, ...colors }[name][brightness])},`;
    }),
    "    ),",
  ];
  /** The values of a Dart enum. */
  const values = (entries) => [
    ...entries.flatMap(([name, lines], i) => [
      `  ${name}(`,
      ...lines,
      i < entries.length - 1 ? "  )," : "  );",
    ]),
    "",
  ];
  const labels = Object.keys(fixed)
    .filter((name) => /^label-[a-z]+$/.test(name))
    .map((label) => [
      label.slice("label-".length),
      [label, `on-${label}`, `${label}-soft`].flatMap((name) => [
        `    ${color(fixed[name].light)},`,
        `    ${color(fixed[name].dark)},`,
      ]),
    ]);

  return [
    "// Written by ./dev.sh theme from tokens.css and accents.css; don't edit it by hand.",
    "import 'package:material_ui/material_ui.dart';",
    "",
    "/// mica's eight accents, each with its colors in light and in dark.",
    "enum MicaAccent {",
    ...values(
      accentPairs(accents).map(([name, colors]) => [
        name,
        [...scheme(colors, "light"), ...scheme(colors, "dark")],
      ]),
    ),
    "  const MicaAccent(this.lightColors, this.darkColors);",
    "",
    "  final ColorScheme lightColors;",
    "  final ColorScheme darkColors;",
    "}",
    "",
    "/// Colors for things people name: tags, projects, dots and bars.",
    "enum MicaLabel {",
    ...values(labels),
    "  const MicaLabel(",
    "    this._light,",
    "    this._dark,",
    "    this._onLight,",
    "    this._onDark,",
    "    this._softLight,",
    "    this._softDark,",
    "  );",
    "",
    "  final Color _light, _dark, _onLight, _onDark, _softLight, _softDark;",
    "",
    "  /// The label's color, for a dot, a bar or text, in light or dark as",
    "  /// [context] is.",
    "  Color color(BuildContext context) => _pick(context, _light, _dark);",
    "",
    "  /// Text and icons on [color].",
    "  Color onColor(BuildContext context) => _pick(context, _onLight, _onDark);",
    "",
    "  /// A soft fill in the label's color, such as a tile behind an icon. What",
    "  /// sits on it is in [color].",
    "  Color softColor(BuildContext context) =>",
    "      _pick(context, _softLight, _softDark);",
    "",
    "  static Color _pick(BuildContext context, Color light, Color dark) =>",
    "      Theme.brightnessOf(context) == Brightness.light ? light : dark;",
    "}",
    "",
  ].join("\n");
}
