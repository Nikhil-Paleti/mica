// Turns a gallery demo into source an app can copy: imports from `mica`, no
// gallery caption around it, and the gallery's layout classes defined in the
// file itself.

// The gallery's shared layout classes (Section.svelte), by their class name.
const layout: Record<string, string> = {
  row: "display: flex;\n    flex-wrap: wrap;\n    align-items: center;\n    gap: var(--mica-space-4);",
  stack: "display: grid;\n    gap: var(--mica-space-4);",
  muted: "color: var(--mica-text-3);\n    font: var(--mica-type-small);",
};

const dedent = (text: string) => text.replace(/^ {2}/gm, "");

/** A demo's source as an app would write it. */
export function example(source: string) {
  let out = source
    .replace(/^[ \t]*import Section from "\.\/Section\.svelte";\n/m, "")
    // The gallery shows each demo twice, light and dark, and only the first
    // copy (pane.primary) listens for keys or holds the toaster. An app
    // shows it once, so that copy is the example.
    .replace(/^[ \t]*import \{ getPane \} from "\.\/pane";\n/m, "")
    .replace(/^[ \t]*const pane = getPane\(\);\n/m, "")
    .replace(/^[ \t]*if \(!pane\.primary\) return;\n/gm, "")
    .replace(/\{#if pane\.primary\}([\s\S]*?)\{\/if\}/g, "$1")
    .replace(/"\.\.\/\.\.\/src(\/[\w./-]+)?"/g, (_, sub = "") => `"mica${sub}"`)
    .replace(
      /^<Section\b[^>]*>\n([\s\S]*?)^<\/Section>\n/gm,
      (_, inner: string) => dedent(inner),
    )
    .replace(/\bv3-(row|stack|muted)\b/g, "demo-$1");
  const css = Object.entries(layout)
    .filter(([name]) => new RegExp(`\\bdemo-${name}\\b`).test(out))
    .map(([name, rules]) => `  .demo-${name} {\n    ${rules}\n  }\n`)
    .join("");
  if (css)
    out = out.includes("<style>\n")
      ? out.replace("<style>\n", `<style>\n${css}`)
      : `${out.trimEnd()}\n\n<style>\n${css}</style>\n`;
  return out.replace(/\n{3,}/g, "\n\n");
}
