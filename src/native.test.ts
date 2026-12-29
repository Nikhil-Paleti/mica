import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { palette as flutter } from "../scripts/flutter.mjs";
import { palette as swift } from "../scripts/swift.mjs";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");

it.each([
  ["Apple", "swift/Palette.swift", swift],
  ["Flutter", "flutter/lib/src/palette.dart", flutter],
])(
  "gives %s apps the same colors as the web (./dev.sh theme --accents rewrites them)",
  (_, file, palette) => {
    expect(read(`../${file}`)).toBe(
      palette(read("tokens.css"), read("accents.css")),
    );
  },
);
