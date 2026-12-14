import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { breakpoints, media } from "./breakpoints";

describe("breakpoints", () => {
  it("increase from sm to lg", () => {
    expect(breakpoints.sm).toBeLessThan(breakpoints.md);
    expect(breakpoints.md).toBeLessThan(breakpoints.lg);
  });

  it("builds min-width media queries", () => {
    expect(media("md")).toBe("(min-width: 900px)");
  });

  it("match the values written in the guidelines", () => {
    const file = "../../docs/guidelines.md";
    const doc = readFileSync(new URL(file, import.meta.url), "utf8");
    for (const [name, px] of Object.entries(breakpoints))
      expect(doc).toContain(`\`${name}\` ${px}px`);
  });
});
