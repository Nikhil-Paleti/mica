import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const src = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(src, { recursive: true, encoding: "utf8" });
/** Every test, and the fixtures tests render, as one text to search. */
const tests = files
  .filter(
    (file) =>
      file.endsWith(".test.ts") ||
      (file.includes("fixtures") && file.endsWith(".svelte")),
  )
  .map((file) => readFileSync(join(src, file), "utf8"))
  .join("\n");

describe("tests", () => {
  it("render every exported component, from its own file", () => {
    const groups = files.filter((file) => /^\w+[/\\]index\.ts$/.test(file));
    expect(groups.length).toBeGreaterThan(10);
    for (const index of groups) {
      const source = readFileSync(join(src, index), "utf8");
      const components = [
        ...source.matchAll(
          /default as (\w+)[^}]*\}\s*from\s*"\.\/(\w+)\.svelte"/g,
        ),
      ];
      for (const [, name, file] of components) {
        expect(tests, `${index}: ${name}`).toContain(`/${file}.svelte"`);
      }
    }
  });
});
