import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");
const tokens = read("./tokens.css");
const base = read("./base.css");

const defined = new Set(
  [...tokens.matchAll(/^\s*(--mica-[a-z0-9-]+):/gm)].map((m) => m[1]!),
);

function used(css: string): string[] {
  return [...css.matchAll(/var\((--mica-[a-z0-9-]+)/g)].map((m) => m[1]!);
}

describe("tokens", () => {
  it("has a 12-step gray scale", () => {
    for (let i = 1; i <= 12; i++)
      expect([...defined]).toContain(`--mica-gray-${i}`);
    expect([...defined]).not.toContain("--mica-gray-13");
  });

  it("only references tokens that exist", () => {
    for (const name of [...used(tokens), ...used(base)]) {
      expect([...defined], name).toContain(name);
    }
  });

  it("gives every theme-dependent color a light and a dark value", () => {
    // Colors are either one value for both themes or light-dark(light, dark).
    const lines = tokens.split("\n").filter((l) => /^\s*--mica-/.test(l));
    for (const line of lines) {
      if (line.includes("light-dark(")) {
        expect(line, line).toMatch(/light-dark\([^,]+,[^)]+\)/);
      }
    }
  });
});
