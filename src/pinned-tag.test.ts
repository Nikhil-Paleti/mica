import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");
const { version } = JSON.parse(read("../package.json")) as { version: string };

// The release pull request sets the version and the tag people copy to
// install it, so the two can't drift apart.
describe("pinned install tag", () => {
  for (const file of [
    "../README.md",
    "../docs/getting-started.md",
    "../docs/versioning.md",
  ]) {
    it(`${file.slice(3)} pins v${version}`, () => {
      const tags = [
        ...read(file).matchAll(/Nikhil-Paleti\/mica#v(\d+\.\d+\.\d+)/g),
      ].map((m) => m[1]);
      expect(tags.length).toBeGreaterThan(0);
      for (const tag of tags) expect(tag).toBe(version);
    });
  }
});
