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
});
