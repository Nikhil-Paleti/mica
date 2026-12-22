// Moves an app's own CSS, Svelte and TypeScript from mica's older token names
// to the Material 3 names mica 0.22 uses. The older names still work through
// 0.23.x as deprecated aliases and are removed in 0.24.0.
//   node node_modules/mica/scripts/migrate-0.22.mjs src        rewrite in place
//   node node_modules/mica/scripts/migrate-0.22.mjs src --dry  list what changes
// One thing it can't do: --mica-surface was a card's white fill and is now
// Material's surface, the page. It is left alone, and listed, for you to check.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { extname, join } from "node:path";

/** Older name → Material 3 name. Order matters: longer names first. */
export const renames = [
  ["--mica-text-disabled", "--mica-on-surface"],
  ["--mica-text-2", "--mica-on-surface-variant"],
  ["--mica-text-3", "--mica-on-surface-variant"],
  ["--mica-text", "--mica-on-surface"],
  ["--mica-bg-subtle", "--mica-surface-container-low"],
  ["--mica-bg", "--mica-surface"],
  ["--mica-raised", "--mica-surface-container"],
  ["--mica-muted", "--mica-surface-container-high"],
  ["--mica-line-strong", "--mica-outline"],
  ["--mica-line-hover", "--mica-on-surface"],
  ["--mica-line", "--mica-outline-variant"],
  ["--mica-accent-soft", "--mica-secondary-container"],
  ["--mica-accent-text", "--mica-on-secondary-container"],
  ["--mica-on-accent", "--mica-on-primary"],
  ["--mica-accent", "--mica-primary"],
  ["--mica-danger-solid", "--mica-error"],
  ["--mica-danger-text", "--mica-error"],
  ["--mica-danger-soft", "--mica-error-container"],
  ["--mica-on-danger", "--mica-on-error"],
  ["--mica-danger", "--mica-error"],
  ["--mica-radius-xs", "--mica-shape-extra-small"],
  ["--mica-radius-sm", "--mica-shape-extra-small"],
  ["--mica-radius-md", "--mica-shape-small"],
  ["--mica-radius-lg", "--mica-shape-medium"],
  ["--mica-radius-xl", "--mica-shape-medium"],
  ["--mica-radius-2xl", "--mica-shape-large"],
  ["--mica-radius-3xl", "--mica-shape-extra-large"],
  ["--mica-radius-full", "--mica-shape-full"],
  ["--mica-type-caption", "--mica-type-body-small"],
  ["--mica-type-small", "--mica-type-body-medium"],
  ["--mica-type-body-lg", "--mica-type-body-large"],
  ["--mica-type-body", "--mica-type-body-medium"],
  ["--mica-type-label", "--mica-type-label-large"],
  ["--mica-type-h4", "--mica-type-title-medium"],
  ["--mica-type-h3", "--mica-type-title-large"],
  ["--mica-type-h2", "--mica-type-headline-small"],
  ["--mica-type-h1", "--mica-type-headline-medium"],
  ["--mica-type-display", "--mica-type-display-small"],
  ["--mica-shadow-card", "--mica-elevation-1"],
  ["--mica-shadow-popover", "--mica-elevation-2"],
  ["--mica-ease-out", "--mica-easing-standard-decelerate"],
  ["--mica-ease-in", "--mica-easing-standard-accelerate"],
  ["--mica-ease", "--mica-easing-standard"],
  ["--mica-duration-fast", "--mica-duration-short2"],
  ["--mica-duration-base", "--mica-duration-short3"],
  ["--mica-duration-slow", "--mica-duration-short4"],
];

const kinds = new Set([".css", ".svelte", ".ts", ".js", ".html"]);
// A name ends where a token name can't go on, so --mica-text leaves --mica-text-2.
const pattern = (name) => new RegExp(`${name}(?![\\w-])`, "g");

/** One file's text with the older names replaced, and how many were. */
export function migrate(text) {
  let count = 0;
  for (const [from, to] of renames)
    text = text.replace(pattern(from), () => (count++, to));
  return { text, count };
}

async function* files(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* files(path);
    else if (kinds.has(extname(entry.name))) yield path;
  }
}

const [dir, flag] = process.argv.slice(2);
if (dir && import.meta.url === `file://${process.argv[1]}`) {
  let total = 0;
  const surface = [];
  for await (const path of files(dir)) {
    const before = await readFile(path, "utf8");
    const { text, count } = migrate(before);
    if (count) {
      total += count;
      console.log(`${path}: ${count}`);
      if (flag !== "--dry") await writeFile(path, text);
    }
    if (pattern("--mica-surface").test(text)) surface.push(path);
  }
  console.log(`${total} names ${flag === "--dry" ? "to change" : "changed"}`);
  if (surface.length)
    console.log(
      `check --mica-surface (now the page, not a card) in:\n  ${surface.join("\n  ")}`,
    );
}
