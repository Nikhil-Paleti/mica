// Every colored Material role in the CSS is exactly what SchemeTonalSpot,
// Material 3's default scheme, gives for its seed. The neutral roles are mica's
// own: a page close to white or black, with a faint tint of the same seed.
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
      if (!role?.getArgb || /surface|outline/.test(name!)) return [];
      const [light, dark] = schemes.map((s) => hexFromArgb(role.getArgb!(s)));
      return [[name, ours, `light-dark(${light}, ${dark})`]];
    },
  );
};

it("gives mica's own colors as Google makes them", () => {
  const seed = tokens.match(/from the seed (#\w{6})/)![1]!;
  const found = roles(tokens, seed);
  expect(found).toHaveLength(17);
  for (const [name, ours, google] of found) expect(ours, name).toBe(google);
});

it("gives the accents' colors as Google makes them", () => {
  const blocks = [...accents.matchAll(/\/\* (\w+): (#\w{6}) \*\/([^}]+)\}/g)];
  expect(blocks).toHaveLength(8);
  for (const [, accent, seed, css] of blocks) {
    const found = roles(css!, seed!);
    // All but the four error roles, which every scheme shares.
    expect(found).toHaveLength(13);
    for (const [name, ours, google] of found)
      expect(ours, `${accent}: ${name}`).toBe(google);
  }
});

it("keeps the page close to white or black, and every gray near gray", () => {
  const neutral =
    /--mica-((?:[a-z-]*(?:surface|outline)|gray|priority)[\w-]*): light-dark\(#(\w+), #(\w+)\);/g;
  const found = [...`${tokens}${accents}`.matchAll(neutral)];
  // 14 roles, 12 grays and 2 priority grays, in mica's own colors and 8 accents.
  expect(found).toHaveLength(28 * 9);
  for (const [line, name, ...pair] of found) {
    const [light, dark] = pair.map((color) =>
      color.match(/../g)!.map((channel) => parseInt(channel, 16)),
    ) as [number[], number[]];
    for (const color of [light, dark])
      expect(Math.max(...color) - Math.min(...color), line).toBeLessThanOrEqual(
        12,
      );
    if (name !== "surface") continue;
    expect(Math.min(...light), line).toBeGreaterThanOrEqual(0xf5);
    expect(Math.max(...dark), line).toBeLessThanOrEqual(0x16);
    // Dark enough to look black, but with a tint you can see.
    expect(Math.max(...dark) - Math.min(...dark), line).toBeGreaterThan(3);
  }
});
