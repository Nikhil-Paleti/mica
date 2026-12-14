import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import * as root from "./index";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(here, "../package.json"), "utf8"));
/** Shared pieces drawn inside other components, not public. */
const internal = new Set([
  "MeterTrack.svelte", // the track inside the meters
  "ModalCore.svelte", // the layer under Dialog and Sheet
  "RowCore.svelte", // the row element under ListRow and ColumnRow
  "RowOpen.svelte", // a row's covering link or button
  "RowFold.svelte", // a tree row's fold button
]);

const groups = Object.keys(pkg.exports)
  .filter((key) => /^\.\/[a-z]+$/.test(key))
  .map((key) => key.slice(2));

describe("group entry points", () => {
  it("has one subpath export per group folder", () => {
    const folders = readdirSync(here, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .filter((entry) =>
        readdirSync(join(here, entry.name)).includes("index.ts"),
      )
      .map((entry) => entry.name);
    expect(groups.sort()).toEqual(folders.sort());
  });

  it("re-exports every group from the root, each name once", async () => {
    const seen = new Map<string, string>();
    for (const group of groups) {
      const mod = await import(`./${group}/index.ts`);
      for (const name of Object.keys(mod)) {
        expect(seen.get(name), `${name} in ${group}`).toBeUndefined();
        seen.set(name, group);
        expect(root[name as keyof typeof root]).toBe(mod[name]);
      }
    }
    expect([...seen.keys()].sort()).toEqual(Object.keys(root).sort());
  });

  it("exports every component from its group", async () => {
    for (const group of groups) {
      const index = readFileSync(join(here, group, "index.ts"), "utf8");
      const components = readdirSync(join(here, group)).filter((file) =>
        file.endsWith(".svelte"),
      );
      for (const file of components) {
        if (internal.has(file)) continue;
        expect(index, `${group}/${file}`).toContain(`"./${file}"`);
      }
    }
  });
});
