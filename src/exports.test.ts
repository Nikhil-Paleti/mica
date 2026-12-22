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
  "ShortcutTip.svelte", // the tooltip a Button or a segment shows its shortcut in
  "ModalCore.svelte", // the layer under Dialog and Sheet
  "SheetHandle.svelte", // the drag handle on a bottom Sheet
  "RowCore.svelte", // the row element under ListRow and ColumnRow
  "RowOpen.svelte", // a row's covering link or button
  "RowFold.svelte", // a tree row's fold button
]);

const groups = Object.keys(pkg.exports)
  .filter((key) => /^\.\/[a-z]+$/.test(key))
  .map((key) => key.slice(2));
/** Groups an app imports on its own, kept out of the root `mica` import. */
const optIn = new Set(["canvas"]);
const rooted = groups.filter((group) => !optIn.has(group));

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

  it("re-exports every group but the opt-in ones from the root, each name once", async () => {
    const seen = new Map<string, string>();
    for (const group of rooted) {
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

describe("opt-in groups", () => {
  it("keep their code out of the root entry", async () => {
    const index = readFileSync(join(here, "index.ts"), "utf8");
    for (const group of optIn) {
      expect(groups).toContain(group);
      expect(index).not.toContain(`"./${group}"`);
      const mod = await import(`./${group}/index.ts`);
      for (const name of Object.keys(mod))
        expect(root, `${group}: ${name}`).not.toHaveProperty(name);
    }
  });
});

describe("mica/icons/extra", () => {
  it("is a subpath export of its own, outside the groups", async () => {
    expect(pkg.exports["./icons/extra"]).toEqual({
      types: "./src/icons/extra/index.ts",
      svelte: "./src/icons/extra/index.ts",
      default: "./src/icons/extra/index.ts",
    });
    const extra = await import("./icons/extra/index.ts");
    expect(Object.keys(extra).sort()).toEqual(["extraIconNames", "extraIcons"]);
    expect(extra.extraIconNames).toContain("dumbbell");
    expect(extra.extraIconNames).not.toContain("camera");
  });

  it("keeps the extra icons out of mica/icons until addIcons adds them", async () => {
    const { extraIcons } = await import("./icons/extra/index.ts");
    const icons = await import("./icons/index.ts");
    for (const name of Object.keys(extraIcons)) {
      expect(icons.iconNames).not.toContain(name);
    }
    expect(() => icons.addIcons(extraIcons)).not.toThrow();
    for (const [name, data] of Object.entries(extraIcons)) {
      expect(icons.iconPath(name)).toBe(data.outline);
      expect(icons.iconPath(name, true)).toBe(data.filled);
    }
  });
});
