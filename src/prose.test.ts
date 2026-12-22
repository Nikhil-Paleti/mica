import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");
const prose = read("./prose.css").replace(/\/\*[\s\S]*?\*\//g, "");
const pkg = JSON.parse(read("../package.json")) as {
  exports: Record<string, unknown>;
};

describe("prose.css", () => {
  it("is exported for apps to import", () => {
    expect(pkg.exports["./prose.css"]).toBe("./src/prose.css");
  });

  it("keeps every element rule at zero specificity past the class", () => {
    // Each selector is .mica-prose (optionally .small or .large) and then :where(...),
    // so an app's own rule on the same element still wins.
    const rules = prose.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...rules.matchAll(/(?:^|[{}])\s*([^{}]+)\{/g)]
      // Split on commas outside parentheses only.
      .flatMap((m) => m[1]!.split(/,(?![^(]*\))/))
      .map((s) => s.replace(/\s+/g, " ").trim())
      .filter((s) => s && !s.startsWith("@layer"));
    expect(selectors.length).toBeGreaterThan(10);
    for (const selector of selectors) {
      expect(selector, selector).toMatch(
        /^\.mica-prose(\.small|\.large)?( > :where\(.*\))?( :where\(.*\))?( > :where\(.*\))?(::marker)?$/,
      );
    }
  });

  it("has a reading size in Material's body-large", () => {
    expect(prose).toMatch(
      /\.mica-prose\.large \{[^}]*font: var\(--mica-type-body-large\)/,
    );
  });

  it("styles task lists from GitHub and from plain renderers", () => {
    expect(prose).toContain("li.task-list-item");
    expect(prose).toContain("li.task,");
  });
});
