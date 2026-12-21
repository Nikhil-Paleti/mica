import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { migrate, renames } from "../scripts/migrate-0.22.mjs";

const tokens = readFileSync("src/tokens.css", "utf8");
const defined = new Set(
  [...tokens.matchAll(/^\s*(--mica-[a-z0-9-]+):/gm)].map((m) => m[1]!),
);

describe("the 0.22 rename script", () => {
  it("moves only names that exist to names that exist", () => {
    for (const [from, to] of renames) {
      expect([...defined], from).toContain(from);
      expect([...defined], to).toContain(to);
    }
  });

  it("renames whole names only, longer ones first", () => {
    const { text, count } = migrate(
      "color: var(--mica-text); color: var(--mica-text-2); font: var(--mica-type-body-lg); border-radius: var(--mica-radius-md);",
    );
    expect(text).toBe(
      "color: var(--mica-on-surface); color: var(--mica-on-surface-variant); font: var(--mica-type-body-large); border-radius: var(--mica-shape-small);",
    );
    expect(count).toBe(4);
  });

  it("leaves --mica-surface and the new names alone", () => {
    const css = "background: var(--mica-surface); color: var(--mica-primary);";
    expect(migrate(css)).toEqual({ text: css, count: 0 });
  });
});
