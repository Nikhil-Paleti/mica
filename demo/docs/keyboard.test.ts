import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { keyboard } from "./keyboard";
import { readAll } from "./props";

const src = join(dirname(fileURLToPath(import.meta.url)), "../../src");

describe("keyboard notes on the docs pages", () => {
  it("names only real components, a few rows each", () => {
    const names = new Set(readAll(src).map((d) => d.name));
    for (const [name, rows] of Object.entries(keyboard)) {
      expect(names.has(name), name).toBe(true);
      expect(rows.length, name).toBeGreaterThan(0);
      expect(rows.length, name).toBeLessThanOrEqual(6);
      for (const [press, does] of rows) {
        expect(press.trim(), name).not.toBe("");
        expect(does, name).toMatch(/^[A-Z]/);
      }
    }
  });
});
