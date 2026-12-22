// mica changes none of Google's colors: every Material role in the CSS is
// what SchemeTonalSpot, Material 3's default scheme, gives for its seed.
// Only the neutral roles under an accent are its own: plain gray.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  Hct,
  MaterialDynamicColors,
  SchemeTonalSpot,
  argbFromHex,
  hexFromArgb,
} from "@material/material-color-utilities";
import { expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(join(here, file), "utf8");
const tokens = read("tokens.css");
const accents = read("accents.css");

/** The CSS's own light-dark() for each role it sets, beside Google's. */
const roles = (css: string, seed: string) => {
  const schemes = [false, true].map(
    (dark) => new SchemeTonalSpot(Hct.fromInt(argbFromHex(seed)), dark, 0),
  );
  const google = MaterialDynamicColors as unknown as Record<
    string,
    { getArgb?(scheme: SchemeTonalSpot): number }
  >;
  return [...css.matchAll(/--mica-([a-z-]+): (light-dark\(#.+\));/g)].flatMap(
    ([, name, ours]) => {
      const role = google[name!.replace(/-(\w)/g, (_, c) => c.toUpperCase())];
      if (!role?.getArgb) return [];
      const [light, dark] = schemes.map((s) => hexFromArgb(role.getArgb!(s)));
      return [[name, ours, `light-dark(${light}, ${dark})`]];
    },
  );
};

it("gives mica's own colors as Google makes them", () => {
  const seed = tokens.match(/from the seed (#\w{6})/)![1]!;
  const found = roles(tokens, seed);
  expect(found).toHaveLength(31);
  for (const [name, ours, google] of found) expect(ours, name).toBe(google);
});

it("gives the accents' colors as Google makes them", () => {
  const blocks = [...accents.matchAll(/\/\* (\w+): (#\w{6}) \*\/([^}]+)\}/g)];
  expect(blocks).toHaveLength(8);
  for (const [, accent, seed, css] of blocks) {
    const found = roles(css!, seed!);
    // Not the four error roles, which every scheme shares, nor the 14 neutral
    // ones, which the accents share.
    expect(found).toHaveLength(13);
    for (const [name, ours, google] of found)
      expect(ours, `${accent}: ${name}`).toBe(google);
  }
});

it("keeps every gray under an accent untinted, on pure white or pure black", () => {
  const [, shared] = accents.match(
    /:root\[data-mica-accent\],\s+\[data-mica-accent\] \[data-theme\] \{([^}]+)\}/,
  )!;
  const grays = [...shared!.matchAll(/: light-dark\((#\w+), (#\w+)\);/g)];
  // 14 neutral roles, the 12 grays and 2 priority grays.
  expect(grays).toHaveLength(28);
  for (const [line, ...pair] of grays)
    for (const color of pair) expect(color, line).toMatch(/^#(\w\w)\1\1$/);
  expect(shared).toContain("--mica-surface: light-dark(#ffffff, #000000);");
});
