import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readTokens, tokensMarkdown } from "./tokens";

const file = join(
  dirname(fileURLToPath(import.meta.url)),
  "../../src/tokens.css",
);
const css = readFileSync(file, "utf8");
const sections = readTokens(css);
const tokens = sections.flatMap((s) => s.tokens);

describe("the token list in the Theming guide", () => {
  it("has every token in tokens.css once", () => {
    const declared = new Set(css.match(/--mica-[\w-]+(?=:)/g));
    expect(tokens.map((t) => t.name).sort()).toEqual([...declared].sort());
  });

  it("gives each section its own title and a note", () => {
    const titles = sections.map((s) => s.title);
    expect(new Set(titles).size).toBe(titles.length);
    for (const s of sections) {
      expect(s.title.length).toBeGreaterThan(0);
      expect(s.title.length).toBeLessThan(40);
      expect(s.note).toContain(s.title);
    }
  });

  it("splits light-dark() into its two values", () => {
    expect(tokens.find((t) => t.name === "--mica-gray-1")).toEqual({
      name: "--mica-gray-1",
      light: "#ffffff",
      dark: "#0d0e13",
    });
    const nested = readTokens(
      "  [data-theme] {\n/* A */ --mica-a: light-dark(rgb(1, 2, 3), #fff);\n  }\n",
    );
    expect(nested[0]?.tokens).toEqual([
      { name: "--mica-a", light: "rgb(1, 2, 3)", dark: "#fff" },
    ]);
    expect(tokens.find((t) => t.name === "--mica-space-1")).toEqual({
      name: "--mica-space-1",
      light: "4px",
    });
  });

  it("writes a table row per token", () => {
    const text = tokensMarkdown(sections);
    expect(text.match(/^\| `--mica-/gm)).toHaveLength(tokens.length);
    expect(text).toContain("| `--mica-space-1` | `4px` | same |");
  });
});
