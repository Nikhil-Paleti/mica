import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));

/** Every component a group's index exports, as [group, name]. */
function components(): [string, string][] {
  const found: [string, string][] = [];
  for (const entry of readdirSync(here, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const index = join(here, entry.name, "index.ts");
    let source: string;
    try {
      source = readFileSync(index, "utf8");
    } catch {
      continue;
    }
    for (const [, name, file] of source.matchAll(
      /default as (\w+)\b[^"]*from "\.\/(\w+)\.svelte"/g,
    )) {
      if (file !== name) throw new Error(`${entry.name}: ${name} is ${file}`);
      found.push([entry.name, name as string]);
    }
  }
  return found;
}

const kebab = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();

/** The markup and script of a component, without its styles. */
function markup(group: string, name: string) {
  const file = readFileSync(join(here, group, `${name}.svelte`), "utf8");
  return file.replace(/<style[\s\S]*?<\/style>/g, "");
}

describe("public root classes", () => {
  const all = components();

  it("finds the exported components", () => {
    expect(all.length).toBeGreaterThan(70);
  });

  it.each(all)("%s/%s puts mica-<name> on its root", (group, name) => {
    const cls = `mica-${kebab(name)}`;
    const pattern = new RegExp(`(?<![\\w-])${cls}(?![\\w-])`);
    expect(markup(group, name), cls).toMatch(pattern);
  });
});
