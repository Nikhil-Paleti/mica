import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { palette } from "../scripts/swift.mjs";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");

it("gives Apple apps the same colors as the web (./dev.sh theme --accents rewrites them)", () => {
  expect(read("../swift/Palette.swift")).toBe(
    palette(read("tokens.css"), read("accents.css")),
  );
});
