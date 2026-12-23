import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { accents } from "./foundations";

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(join(here, file), "utf8");
const css = read("accents.css");
const tokens = read("tokens.css");

/** Every light-dark(#a, #b) token in some CSS, as [light, dark]. */
const pairs = (text: string) =>
  Object.fromEntries(
    [
      ...text.matchAll(
        /--mica-([\w-]+): light-dark\((#[0-9a-f]{6}), (#[0-9a-f]{6})\);/g,
      ),
    ].map(([, name, light, dark]) => [name!, [light!, dark!] as const]),
  );
const blocks = Object.fromEntries(
  [...css.matchAll(/:root\[data-mica-accent="(\w+)"\],([^}]+)\}/g)].map(
    ([, name, block]) => [name!, block!],
  ),
);
const defaults = pairs(tokens);

const linear = (hex: string) =>
  [1, 3, 5].map((i) => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
const luminance = (hex: string) => {
  const [r, g, b] = linear(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
/** A color's hue in OKLab, in degrees. */
const hue = (hex: string) => {
  const [r, g, b] = linear(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return (Math.atan2(y, x) * 180) / Math.PI;
};

const surfaces = [
  "surface",
  "surface-container-lowest",
  "surface-container-low",
  "surface-container",
  "surface-container-high",
  "surface-container-highest",
];
/** Text and what it is drawn on. */
const text: [string, string][] = [
  ...["primary", "secondary", "tertiary"].flatMap((role) => [
    [`on-${role}`, role] as [string, string],
    [`on-${role}-container`, `${role}-container`] as [string, string],
  ]),
  ["inverse-on-surface", "inverse-surface"],
  ["inverse-primary", "inverse-surface"],
  ...surfaces.flatMap((ground) =>
    ["on-surface", "on-surface-variant", "primary"].map(
      (on) => [on, ground] as [string, string],
    ),
  ),
  ...["error", "label-green", "label-amber", "label-blue"].map(
    (on) => [on, "surface"] as [string, string],
  ),
];

describe("accents.css", () => {
  it("has a block for every name mica exports, and no other", () => {
    expect(Object.keys(blocks)).toEqual([...accents]);
    expect(
      css.match(/\[data-mica-accent="\w+"\] \[data-theme\] \{/g),
    ).toHaveLength(accents.length);
    // An AccentPicker's swatch, which has to win over the page's own accent.
    expect(
      css.match(/:root \[data-mica-accent="\w+"\]\[data-theme\],/g),
    ).toHaveLength(accents.length);
  });

  it("sets every color the seed gives but error and the labels", () => {
    const seed = tokens.slice(0, tokens.indexOf("--mica-label-"));
    const names = Object.keys(pairs(seed)).filter((n) => !n.includes("error"));
    for (const name of accents)
      expect(Object.keys(pairs(blocks[name]!)), name).toEqual(names);
  });

  it("keeps text at 4.5:1, body text at 16:1 and outlines at 3:1 on the page, in every accent", () => {
    for (const name of accents) {
      const color = { ...defaults, ...pairs(blocks[name]!) };
      for (const theme of [0, 1] as const) {
        const ratio = (on: string, ground: string) =>
          contrast(color[on]![theme], color[ground]![theme]);
        for (const [on, ground] of text)
          expect(
            ratio(on, ground),
            `${name}: ${on} on ${ground}, ${theme ? "dark" : "light"}`,
          ).toBeGreaterThanOrEqual(4.5);
        expect(ratio("on-surface", "surface"), name).toBeGreaterThan(16);
        for (const on of ["outline", "secondary"])
          expect(ratio(on, "surface"), `${name}: ${on}`).toBeGreaterThanOrEqual(
            3,
          );
      }
    }
  });

  it("tints every gray with its accent's own hue", () => {
    // A tint this faint is a few steps of one channel, so rounding to hex can
    // turn it by up to 20 degrees. A gray that looks pink by blue is 60 off.
    for (const [name, block] of [
      ["default", tokens],
      ...Object.entries(blocks),
    ])
      for (const [token, values] of Object.entries(pairs(block!)))
        if (/surface|outline|gray-|priority-/.test(token))
          for (const theme of [0, 1] as const) {
            if (values[theme] === "#ffffff") continue;
            const off = hue(values[theme]) - hue(pairs(block!).primary![0]);
            expect(
              Math.abs(((off + 540) % 360) - 180),
              `${name}: ${token} ${values[theme]}, ${theme ? "dark" : "light"}`,
            ).toBeLessThan(25);
          }
  });

  it("stays out of tokens.css and base.css, so apps without it don't change", () => {
    const base = read("base.css");
    for (const file of [tokens, base])
      expect(file).not.toMatch(/data-mica-accent|accents\.css/);
  });
});
