import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readAll } from "./props";
import { touch } from "./touch";

const src = join(dirname(fileURLToPath(import.meta.url)), "../../src");

describe("pointer and touch notes on the docs pages", () => {
  it("names only real components, a few rows each", () => {
    const names = new Set(readAll(src).map((d) => d.name));
    for (const [name, rows] of Object.entries(touch)) {
      expect(names.has(name), name).toBe(true);
      expect(rows.length, name).toBeGreaterThan(0);
      expect(rows.length, name).toBeLessThanOrEqual(8);
      for (const [gesture, does] of rows) {
        expect(gesture, name).toMatch(/^[A-Z]/);
        expect(does, name).toMatch(/^[A-Z]/);
      }
    }
  });
});
