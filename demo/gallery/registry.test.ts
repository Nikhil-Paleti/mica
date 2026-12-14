import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { groups } from "./registry";

const src = join(dirname(fileURLToPath(import.meta.url)), "../../src");
const folders = readdirSync(src, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((name) => readdirSync(join(src, name)).includes("index.ts"))
  .filter((name) => name !== "utils");

const gallery = dirname(fileURLToPath(import.meta.url));
const registry = readFileSync(join(gallery, "registry.ts"), "utf8");
/** Each demo's source, by the name registry.ts imports it as. */
const demoSource = new Map(
  [...registry.matchAll(/import (\w+) from "\.\/(\w+\.svelte)"/g)].map((m) => [
    m[1]!,
    readFileSync(join(gallery, m[2]!), "utf8"),
  ]),
);
/** The demo each entry id uses: e("id", "Name", Demo, ...) in registry.ts. */
const demoOf = new Map(
  [...registry.matchAll(/e\(\s*"([\w-]+)",\s*"[^"]*",\s*(\w+)/g)].map((m) => [
    m[1]!,
    m[2]!,
  ]),
);

/** Components each group's index.ts exports, by name. */
const exported = (group: string) =>
  [
    ...readFileSync(join(src, group, "index.ts"), "utf8").matchAll(
      /default as (\w+)/g,
    ),
  ].map((match) => match[1]);

describe("docs registry", () => {
  it("has the same groups as src/, in a page each", () => {
    expect(groups.map((group) => group.id).sort()).toEqual(folders.sort());
  });

  it("shows every exported component in its own group", () => {
    for (const group of groups) {
      const shown = group.entries.flatMap((entry) => entry.components);
      expect(shown.sort(), group.id).toEqual(exported(group.id).sort());
    }
  });

  it("uses each id once", () => {
    const ids = groups.flatMap((group) => group.entries.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("draws every component an entry lists in that entry's demo", () => {
    for (const group of groups) {
      for (const entry of group.entries) {
        const source = demoSource.get(demoOf.get(entry.id) ?? "");
        expect(source, `${entry.id}: demo file`).toBeDefined();
        for (const name of entry.components) {
          expect(source, `${entry.id} draws <${name}>`).toMatch(
            new RegExp(`<${name}[\\s/>]`),
          );
        }
      }
    }
  });
});
