import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeEach, describe, expect, it } from "vitest";

const src = join(dirname(fileURLToPath(import.meta.url)), "..");
const css = readFileSync(join(src, "utils/reveal.css"), "utf8");
/** What hides, without the pointer: jsdom has none. */
const hidden = css
  .match(/\.mica-reveal:not\([\s\S]*?(?= \{)/)![0]
  .replace(/:hover,\s*/, "");

describe("mica-reveal", () => {
  let button: HTMLButtonElement;
  beforeEach(() => {
    document.body.innerHTML = `<ul><li class="mica-list-row"><a href="#row">Row</a><button class="mica-reveal">Rename</button></li></ul>`;
    button = document.querySelector("button")!;
  });

  it("is in base.css, and only hides where there is a pointer to hover", () => {
    const base = readFileSync(join(src, "base.css"), "utf8");
    expect(base).toContain('@import "./utils/reveal.css";');
    expect(css).toContain("@media (hover: hover)");
    expect(css).not.toMatch(/display|visibility/);
  });

  it("shows while the focus is in its row", () => {
    expect(button.matches(hidden)).toBe(true);
    document.querySelector("a")!.focus();
    expect(button.matches(hidden)).toBe(false);
  });

  it("stays while the menu it opened is open", () => {
    button.setAttribute("aria-expanded", "true");
    expect(button.matches(hidden)).toBe(false);
  });
});
