// An app's colors from one seed color, as Material 3 makes them.
//   ./dev.sh theme '#0b57d0'           print a :root, [data-theme] block to paste in an app
//   ./dev.sh theme '#0b57d0' --tokens  rewrite mica's own defaults in tokens.css
//   ./dev.sh theme --accents           rewrite the ready-made accents in accents.css
// The roles come from Google's material-color-utilities, light and dark, so
// apps ship no color code. The scheme is Material's default, Tonal Spot, in
// its tones, with three changes that keep the seed clear and the grays
// gray, as in Gmail and Calendar:
// - primary and secondary keep the seed's own chroma, as the Fidelity scheme
//   does, so the seed #0b57d0 stays #0856cf and not Tonal Spot's #495d92;
// - the neutral palettes have no chroma, as the Monochrome scheme's do, so
//   surfaces, outlines and text are plain gray and not tinted by the seed;
// - the light page (surface) is white, neutral tone 100.
// The accents make only the first change: their page, surfaces, outlines and
// text keep Tonal Spot's own faint tint.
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
  SchemeFidelity,
  DynamicScheme,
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
// mica's 12-step gray scale on the scheme's neutral palette: 1-2 grounds,
// 3-5 fills, 6-8 lines, 9-12 text, as before.
const grayTones = [
  [100, 4],
  [98, 6],
  [96, 10],
  [94, 12],
  [92, 17],
  [90, 22],
  [80, 30],
  [70, 40],
  [60, 50],
  [50, 60],
  [30, 80],
  [10, 90],
];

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
const scheme = (seed, isDark, tinted = false) => {
  const source = Hct.fromInt(argbFromHex(seed));
  const gray = TonalPalette.fromHueAndChroma(source.hue, 0);
  const spot = new SchemeTonalSpot(source, isDark, 0);
  const fidelity = new SchemeFidelity(source, isDark, 0);
  return new DynamicScheme({
    sourceColorHct: source,
    variant: spot.variant,
    contrastLevel: 0,
    isDark,
    primaryPalette: fidelity.primaryPalette,
    secondaryPalette: fidelity.secondaryPalette,
    tertiaryPalette: spot.tertiaryPalette,
    neutralPalette: tinted ? spot.neutralPalette : gray,
    neutralVariantPalette: tinted ? spot.neutralVariantPalette : gray,
  });
};
const hex = (argb) => hexFromArgb(argb);

if (seed === "--accents") {
  // The error roles are the same in every scheme, so tokens.css has them.
  const tinted = roles.filter((role) => !/error/i.test(role));
  const blocks = Object.entries(accents).map(([name, seed]) => {
    const [light, dark] = [scheme(seed, false, true), scheme(seed, true, true)];
    const accent = `[data-mica-accent="${name}"]`;
    return [
      `  /* ${name}: ${seed} */`,
      `  :root${accent},`,
      `  ${accent} [data-theme] {`,
      ...tinted.map(
        (role) =>
          `    --mica-${kebab(role)}: light-dark(${hex(M[role].getArgb(light))}, ${hex(M[role].getArgb(dark))});`,
      ),
      "  }",
    ].join("\n");
  });
  await writeFile(
    "src/accents.css",
    `/*
 * Ready-made accents, for an app that offers a choice of colors: set
 * data-mica-accent="violet" on <html>. Load it beside tokens.css, in any order.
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

const light = scheme(seed, false);
const dark = scheme(seed, true);
const gray = light.neutralPalette;
// The light page is white, as in Google's web apps.
const white = new Set(["surface", "surfaceBright"]);
const lightArgb = (role) =>
  white.has(role) ? gray.tone(100) : M[role].getArgb(light);
const note = (text) => `/* ${text} */`;
const lines = [
  note(
    `Color roles: Material 3's, from the seed ${seed.toLowerCase()} through Google's material-color-utilities (./dev.sh theme): Tonal Spot's tones, the seed's own chroma for primary and secondary, plain gray neutrals and a white page. primary: filled buttons, checked controls, links. secondary-container: selected and current items (nav, chips, segments). surface: the page, and its five containers, lowest to highest, what sits on it. on-surface: text. on-surface-variant: secondary text and icons. outline: field and control borders. outline-variant: dividers.`,
  ),
  ...roles.map(
    (role) =>
      `--mica-${kebab(role)}: light-dark(${hex(lightArgb(role))}, ${hex(M[role].getArgb(dark))});`,
  ),
  note(
    "Gray scale: the scheme's neutral palette, plain gray, in 12 steps. 1-2 grounds, 3-5 fills, 6-8 lines, 9-12 text.",
  ),
  ...grayTones.map(
    ([l, d], i) =>
      `--mica-gray-${i + 1}: light-dark(${hex(light.neutralPalette.tone(l))}, ${hex(dark.neutralPalette.tone(d))});`,
  ),
  note(
    "Priority grays: a StatusIcon's ring for medium, low and no priority, three neutral tones that step apart clearly (1.8:1 or more) and stay at 3:1 or more on the page.",
  ),
  `--mica-priority-medium: var(--mica-on-surface);`,
  `--mica-priority-low: light-dark(${hex(light.neutralPalette.tone(32))}, ${hex(dark.neutralPalette.tone(66))});`,
  `--mica-priority-none: light-dark(${hex(light.neutralPalette.tone(55))}, ${hex(dark.neutralPalette.tone(42))});`,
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
