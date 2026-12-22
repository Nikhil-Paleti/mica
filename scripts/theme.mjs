// An app's colors from one seed color, as Material 3 makes them.
//   ./dev.sh theme '#0b57d0'           print a :root, [data-theme] block to paste in an app
//   ./dev.sh theme '#0b57d0' --tokens  rewrite mica's own defaults in tokens.css
//   ./dev.sh theme --accents           rewrite the ready-made accents in accents.css
// The roles come from Google's material-color-utilities (Tonal Spot, Material
// 3's default scheme, unchanged), light and dark, so apps ship no color code.
// Only the accents depart from it: their neutral roles have no tint, on a pure
// white page, or a pure black one for OLED screens.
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

// The accents' neutral roles and gray scale, as tones of plain gray.
const plain = {
  surfaceDim: [87, 0],
  surface: [100, 0],
  surfaceBright: [100, 20],
  surfaceContainerLowest: [100, 0],
  surfaceContainerLow: [96, 6],
  surfaceContainer: [94, 10],
  surfaceContainerHigh: [92, 14],
  surfaceContainerHighest: [90, 20],
  onSurface: [10, 95],
  onSurfaceVariant: [30, 85],
  outline: [50, 60],
  outlineVariant: [80, 30],
  inverseSurface: [20, 90],
  inverseOnSurface: [95, 20],
  "gray-1": [100, 0],
  "gray-2": [98, 4],
  "gray-3": [96, 6],
  "gray-4": [94, 10],
  "gray-5": [92, 14],
  "gray-6": [90, 20],
  "gray-7": [80, 30],
  "gray-8": [70, 40],
  "gray-9": [60, 50],
  "gray-10": [50, 60],
  "gray-11": [30, 85],
  "gray-12": [10, 95],
  "priority-low": [32, 66],
  "priority-none": [55, 42],
};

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
const scheme = (seed, isDark) =>
  new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), isDark, 0);
const hex = (argb) => hexFromArgb(argb);
const grays = (light, dark) =>
  grayTones.map(
    ([l, d], i) =>
      `--mica-gray-${i + 1}: light-dark(${hex(light.neutralPalette.tone(l))}, ${hex(dark.neutralPalette.tone(d))});`,
  );
const priorityGrays = (light, dark) => [
  `--mica-priority-low: light-dark(${hex(light.neutralPalette.tone(32))}, ${hex(dark.neutralPalette.tone(66))});`,
  `--mica-priority-none: light-dark(${hex(light.neutralPalette.tone(55))}, ${hex(dark.neutralPalette.tone(42))});`,
];

if (seed === "--accents") {
  // The error roles are the same in every scheme, so tokens.css has them.
  const colored = roles.filter((r) => !/error/i.test(r) && !(r in plain));
  const gray = TonalPalette.fromHueAndChroma(0, 0);
  const shared = Object.entries(plain).map(
    ([role, [light, dark]]) =>
      `    --mica-${kebab(role)}: light-dark(${hex(gray.tone(light))}, ${hex(gray.tone(dark))});`,
  );
  const blocks = Object.entries(accents).map(([name, seed]) => {
    const [light, dark] = [scheme(seed, false), scheme(seed, true)];
    const accent = `[data-mica-accent="${name}"]`;
    return [
      `  /* ${name}: ${seed} */`,
      `  :root${accent},`,
      `  ${accent} [data-theme] {`,
      ...colored.map(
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
 * With any of them the page is pure white or pure black, and nothing gray is
 * tinted. Without one, mica's own colors stay as they are.
 * Written by ./dev.sh theme --accents; don't edit it by hand.
 */

@layer mica {
  :root[data-mica-accent],
  [data-mica-accent] [data-theme] {
${shared.join("\n")}
  }

${blocks.join("\n\n")}
}
`,
  );
  console.log(`src/accents.css: ${Object.keys(accents).join(", ")}`);
  process.exit();
}

const light = scheme(seed, false);
const dark = scheme(seed, true);
const note = (text) => `/* ${text} */`;
const lines = [
  note(
    `Color roles: Material 3's, from the seed ${seed.toLowerCase()} through Google's material-color-utilities (./dev.sh theme), in its default scheme, Tonal Spot, unchanged. primary: filled buttons, checked controls, links. secondary-container: selected and current items (nav, chips, segments). surface: the page, and its five containers, lowest to highest, what sits on it. on-surface: text. on-surface-variant: secondary text and icons. outline: field and control borders. outline-variant: dividers.`,
  ),
  ...roles.map(
    (role) =>
      `--mica-${kebab(role)}: light-dark(${hex(M[role].getArgb(light))}, ${hex(M[role].getArgb(dark))});`,
  ),
  note(
    "Gray scale: the scheme's neutral palette in 12 steps. 1-2 grounds, 3-5 fills, 6-8 lines, 9-12 text.",
  ),
  ...grays(light, dark),
  note(
    "Priority grays: a StatusIcon's ring for medium, low and no priority, three neutral tones that step apart clearly (1.8:1 or more) and stay at 3:1 or more on the page.",
  ),
  `--mica-priority-medium: var(--mica-on-surface);`,
  ...priorityGrays(light, dark),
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
