// An app's colors from one seed color, as Material 3 makes them.
//   ./dev.sh theme '#0b57d0'           print a :root, [data-theme] block to paste in an app
//   ./dev.sh theme '#0b57d0' --tokens  rewrite mica's own defaults in tokens.css
//   ./dev.sh theme --accents           rewrite the ready-made accents in accents.css
// The colored roles come from Google's material-color-utilities (Tonal Spot,
// Material 3's default scheme, unchanged), light and dark, so apps ship no
// color code. The neutral ones are mica's: a page closer to white or black, as on
// Google's own websites, and text further from it, so it is easy to read.
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "vite";

// The accents' seeds, from Material's palettes. Their names are also in
// src/foundations/accents.ts, for apps.
const accents = {
  blue: "#0b57d0",
  violet: "#673ab7",
  magenta: "#9c27b0",
  red: "#f44336",
  orange: "#ff9800",
  yellow: "#ffeb3b",
  green: "#4caf50",
  cyan: "#00bcd4",
};

const [seed, flag] = process.argv.slice(2);
if (seed !== "--accents" && !/^#[0-9a-f]{6}$/i.test(seed ?? "")) {
  console.error("usage: ./dev.sh theme '#rrggbb' [--tokens] | --accents");
  process.exit(1);
}

// The utilities ship ES modules without file extensions, which Node can't
// load on its own; Vite resolves them.
const server = await createServer({
  logLevel: "error",
  server: { middlewareMode: true },
  appType: "custom",
});
const {
  argbFromHex,
  hexFromArgb,
  Hct,
  SchemeTonalSpot,
  TonalPalette,
  MaterialDynamicColors: M,
  customColor,
} = await server.ssrLoadModule("@material/material-color-utilities");
await server.close();

// Every Material 3 color role, in the order Material lists them.
const roles = [
  "primary",
  "onPrimary",
  "primaryContainer",
  "onPrimaryContainer",
  "secondary",
  "onSecondary",
  "secondaryContainer",
  "onSecondaryContainer",
  "tertiary",
  "onTertiary",
  "tertiaryContainer",
  "onTertiaryContainer",
  "error",
  "onError",
  "errorContainer",
  "onErrorContainer",
  "surfaceDim",
  "surface",
  "surfaceBright",
  "surfaceContainerLowest",
  "surfaceContainerLow",
  "surfaceContainer",
  "surfaceContainerHigh",
  "surfaceContainerHighest",
  "onSurface",
  "onSurfaceVariant",
  "outline",
  "outlineVariant",
  "inverseSurface",
  "inverseOnSurface",
  "inversePrimary",
];
// scrim and shadow are black in every scheme: tokens.css sets the scrim with
// Material's 32% and the shadows with their own opacities.
// The neutrals' tones, light and dark. 99 is the light page: Google's own,
// halfway to white.
const tones = {
  surfaceDim: [88, 5],
  surface: [99, 5],
  surfaceBright: [99, 22],
  surfaceContainerLowest: [100, 3],
  surfaceContainerLow: [96, 9],
  surfaceContainer: [94, 11],
  surfaceContainerHigh: [92, 15],
  surfaceContainerHighest: [90, 20],
  onSurface: [8, 96],
  onSurfaceVariant: [28, 86],
  outline: [48, 60],
  outlineVariant: [80, 30],
  inverseSurface: [20, 90],
  inverseOnSurface: [95, 20],
  // mica's 12-step gray scale: 1-2 grounds, 3-5 fills, 6-8 lines, 9-12 text.
  "gray-1": [100, 3],
  "gray-2": [99, 5],
  "gray-3": [96, 9],
  "gray-4": [94, 11],
  "gray-5": [92, 15],
  "gray-6": [90, 20],
  "gray-7": [80, 30],
  "gray-8": [70, 40],
  "gray-9": [60, 50],
  "gray-10": [48, 60],
  "gray-11": [28, 86],
  "gray-12": [8, 96],
  "priority-low": [32, 66],
  "priority-none": [55, 42],
};
const grays = Object.keys(tones).filter((name) => name.startsWith("gray-"));
const priorityGrays = ["priority-low", "priority-none"];

// The label hues' sources, mica's own from before 0.22, which Material
// harmonizes toward the seed.
const hues = {
  red: "#e5484d",
  orange: "#f76b15",
  amber: "#ffc53d",
  green: "#30a46c",
  teal: "#12a594",
  blue: "#0090ff",
  purple: "#8e4ec6",
  pink: "#d6409f",
};

const kebab = (name) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const hex = (argb) => hexFromArgb(argb);
/** How strong a color's tint looks: its chroma in OKLab. */
const strength = (argb) => {
  const [r, g, b] = [16, 8, 0].map((shift) => {
    const v = ((argb >> shift) & 255) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return Math.hypot(
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  );
};
/** The chroma that tints a dark page as strongly in every hue, as Google's blue. */
const darkChroma = (hue) => {
  const off = (c) => Math.abs(strength(Hct.from(hue, c, 5).toInt()) - 0.0115);
  const chromas = Array.from({ length: 135 }, (_, i) => 0.5 + i / 10);
  return chromas.reduce((best, c) => (off(c) < off(best) ? c : best));
};
/** The CSS for some of a seed's colors: roles, grays or priority grays. */
const colors = (seed, names) => {
  const source = Hct.fromInt(argbFromHex(seed));
  const light = new SchemeTonalSpot(source, false, 0);
  const dark = new SchemeTonalSpot(source, true, 0);
  // A third of Google's tint, but more on dark surfaces, where it would not show.
  const faint = TonalPalette.fromHueAndChroma(source.hue, 2);
  const surfaces = TonalPalette.fromHueAndChroma(
    source.hue,
    darkChroma(source.hue),
  );
  // Mixed, since tone 99 itself comes out pink for warm hues.
  const page = M.surface.getArgb(light);
  const nearWhite = argbFromHex(
    hex(page).replace(/\w\w/g, (c) =>
      Math.round((parseInt(c, 16) + 255) / 2).toString(16),
    ),
  );
  return names.map((name) => {
    const [l, d] = tones[name] ?? [];
    const pair = tones[name]
      ? [
          l === 99 ? nearWhite : faint.tone(l),
          (name.startsWith("surface") ? surfaces : faint).tone(d),
        ]
      : [M[name].getArgb(light), M[name].getArgb(dark)];
    return `--mica-${kebab(name)}: light-dark(${pair.map(hex).join(", ")});`;
  });
};

if (seed === "--accents") {
  // The error roles are the same in every scheme, so tokens.css has them.
  const names = [
    ...roles.filter((role) => !/error/i.test(role)),
    ...grays,
    ...priorityGrays,
  ];
  const blocks = Object.entries(accents).map(([name, seed]) => {
    const accent = `[data-mica-accent="${name}"]`;
    return [
      `  /* ${name}: ${seed} */`,
      `  :root${accent},`,
      `  :root ${accent}[data-theme],`,
      `  ${accent} [data-theme] {`,
      ...colors(seed, names).map((line) => `    ${line}`),
      "  }",
    ].join("\n");
  });
  await writeFile(
    "src/accents.css",
    `/*
 * Ready-made accents, for an app that offers a choice of colors: set
 * data-mica-accent="violet" on <html>. Load it beside tokens.css, in any order.
 * An element with its own data-mica-accent and data-theme shows that accent on a
 * page in another, as AccentPicker's swatches do.
 * Written by ./dev.sh theme --accents; don't edit it by hand.
 */

@layer mica {
${blocks.join("\n\n")}
}
`,
  );
  console.log(`src/accents.css: ${Object.keys(accents).join(", ")}`);
  process.exit();
}

const note = (text) => `/* ${text} */`;
const lines = [
  note(
    `Color roles: Material 3's, from the seed ${seed.toLowerCase()} through Google's material-color-utilities (./dev.sh theme), in its default scheme, Tonal Spot. The neutral ones, from surface-dim to inverse-on-surface, are mica's: a page close to white or black with a faint tint of the seed, as on Google's own websites, and text at about 17:1. primary: filled buttons, checked controls, links. secondary-container: selected and current items (nav, chips, segments). surface: the page, and its five containers, lowest to highest, what sits on it. on-surface: text. on-surface-variant: secondary text and icons. outline: field and control borders. outline-variant: dividers.`,
  ),
  ...colors(seed, roles),
  note(
    "Gray scale: gray with a trace of the seed, in 12 steps. 1-2 grounds, 3-5 fills, 6-8 lines, 9-12 text.",
  ),
  ...colors(seed, grays),
  note(
    "Priority grays: a StatusIcon's ring for medium, low and no priority, three neutral tones that step apart clearly (1.8:1 or more) and stay at 3:1 or more on the page.",
  ),
  `--mica-priority-medium: var(--mica-on-surface);`,
  ...colors(seed, priorityGrays),
  note(
    "Label colors: tags, projects, avatars, and the ok, warn and info states. Each hue is a Material 3 custom color harmonized to the seed: the hue itself for dots and colored text (4.5:1 on the page and on its soft fill), -soft its container for washes, on-label the glyph color on the hue. Gray is the neutral roles, set below.",
  ),
  ...Object.entries(hues).flatMap(([name, source]) => {
    const c = customColor(argbFromHex(seed), {
      value: argbFromHex(source),
      name,
      blend: true,
    });
    return [
      `--mica-label-${name}: light-dark(${hex(c.light.color)}, ${hex(c.dark.color)});`,
      `--mica-label-${name}-soft: light-dark(${hex(c.light.colorContainer)}, ${hex(c.dark.colorContainer)});`,
      `--mica-label-${name}-text: var(--mica-label-${name});`,
      `--mica-on-label-${name}: light-dark(${hex(c.light.onColor)}, ${hex(c.dark.onColor)});`,
    ];
  }),
];

if (flag === "--tokens") {
  const file = "src/tokens.css";
  const css = await readFile(file, "utf8");
  const start = "/* seed:start */";
  const end = "/* seed:end */";
  const from = css.indexOf(start);
  const to = css.indexOf(end);
  if (from === -1 || to === -1) throw new Error(`${file} has no seed block`);
  const indent = "    ";
  const block = lines.map((line) => `${indent}${line}`).join("\n");
  await writeFile(
    file,
    `${css.slice(0, from + start.length)}\n${block}\n${indent}${css.slice(to)}`,
  );
  console.log(`${file}: colors from ${seed}`);
} else {
  console.log(
    `:root,\n[data-theme] {\n${lines.map((line) => `  ${line}`).join("\n")}\n}`,
  );
}
