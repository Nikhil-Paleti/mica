// mica changes none of Google's colors: every Material role in the CSS is
// what SchemeTonalSpot, Material 3's default scheme, gives for its seed.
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

it("gives the accents as Google makes them", () => {
  const blocks = [
    ...read("accents.css").matchAll(/\/\* (\w+): (#\w{6}) \*\/([^}]+)\}/g),
  ];
  expect(blocks).toHaveLength(8);
  for (const [, accent, seed, css] of blocks) {
    const found = roles(css!, seed!);
    // All but the four error roles, which every scheme shares.
    expect(found).toHaveLength(27);
    for (const [name, ours, google] of found)
      expect(ours, `${accent}: ${name}`).toBe(google);
  }
});
