import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

// A variable path keeps Vite from rewriting new URL() into an asset URL.
const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");

describe("logo", () => {
  it.each(["mark.svg", "wordmark.svg"])("%s is one color", (file) => {
    const svg = read(file);
    expect(svg).toContain('fill="currentColor"');
    expect(svg).not.toMatch(/#[0-9a-f]{3,6}/i);
  });

  it.each(["mark-accent.svg", "wordmark-accent.svg", "favicon.svg"])(
    "%s has a color for each layer",
    (file) => {
      expect(read(file).match(/#[0-9a-f]{6}/g)).toEqual([
        "#8250f5",
        "#ff4f8b",
        "#00a7c4",
      ]);
    },
  );

  it("the favicon is the mark in color", () => {
    expect(read("favicon.svg")).toBe(read("mark-accent.svg"));
  });

  it("every file is a labeled image with no outside references", () => {
    for (const file of [
      "mark.svg",
      "mark-accent.svg",
      "wordmark.svg",
      "wordmark-accent.svg",
      "favicon.svg",
    ]) {
      const svg = read(file);
      expect(svg, file).toMatch(/^<svg [^>]*role="img"[^>]*aria-label="mica"/);
      expect(svg, file).not.toMatch(
        /href=|<text|<script|https?:\/\/(?!www\.w3\.org\/2000\/svg)/,
      );
    }
  });
});
