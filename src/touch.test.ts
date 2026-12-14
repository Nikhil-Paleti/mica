import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(join(here, file), "utf8");

describe("text on touch screens", () => {
  it("defines a 16px touch size, the size below which iOS zooms", () => {
    expect(read("tokens.css")).toMatch(/--mica-font-size-touch:\s*16px;/);
  });

  it("raises an app's own fields to it in base.css", () => {
    const base = read("base.css");
    expect(base).toMatch(/@media \(pointer: coarse\)/);
    expect(base).toContain("var(--mica-font-size-touch)");
  });

  it("raises every text input in a component to it", () => {
    // Every component, in whichever group folder it lives.
    const files = readdirSync(here, {
      recursive: true,
      encoding: "utf8",
    }).filter((f) => f.endsWith(".svelte") && !f.includes("fixtures"));
    const typed = files.filter((file) => {
      const source = read(file);
      // Checkboxes and switches are inputs too, but hold no typed text.
      return (
        /<textarea/.test(source) ||
        (/<input/.test(source) && !/type="checkbox"/.test(source))
      );
    });
    expect(typed.length).toBeGreaterThan(3);
    for (const file of typed) {
      const source = read(file);
      expect(source, file).toMatch(/@media \(pointer: coarse\)/);
      expect(source, file).toContain("var(--mica-font-size-touch)");
    }
  });
});
