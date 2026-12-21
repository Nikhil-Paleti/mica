// Reads src/tokens.css into sections of tokens for the Theming guide: each
// comment in the :root, [data-theme] block starts a section, and each token keeps its
// light and dark values. The guide's list is built from it, so it can't drift
// from the CSS.
export type Token = { name: string; light: string; dark?: string };
export type Section = { title: string; note: string; tokens: Token[] };

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

/** The first phrase of a comment, as a heading: "Accent: monochrome…" → "Accent". */
const titleOf = (note: string) => (note.split(/[.:,;(]| - /)[0] ?? "").trim();

/** `light-dark(a, b)` as its two values, anything else as one. */
function values(value: string): Pick<Token, "light" | "dark"> {
  const match = /^light-dark\((.*)\)$/.exec(value);
  let depth = 0;
  const inner = match?.[1];
  if (inner === undefined) return { light: value };
  for (let i = 0; i < inner.length; i++) {
    if (inner[i] === "(") depth++;
    else if (inner[i] === ")") depth--;
    else if (inner[i] === "," && depth === 0)
      return {
        light: inner.slice(0, i).trim(),
        dark: inner.slice(i + 1).trim(),
      };
  }
  return { light: value };
}

export function readTokens(css: string): Section[] {
  const start = css.search(/^ {2}\[data-theme\] \{$/m);
  const body = css.slice(start, css.indexOf("\n  }\n", start));
  const sections: Section[] = [];
  // A comment, or a declaration that runs to its semicolon.
  const part = /\/\*([\s\S]*?)\*\/|(--mica-[\w-]+):\s*([^;]+);/g;
  let last: "comment" | "token" = "token";
  for (const [, comment, name = "", value = ""] of body.matchAll(part)) {
    if (comment !== undefined) {
      const note = squash(comment);
      // The markers around the seed's colors, which ./dev.sh theme rewrites.
      if (/^seed:(start|end)$/.test(note)) continue;
      const previous = sections.at(-1);
      // A bare heading comment ("Radius") followed by its description.
      if (last === "comment" && previous && !previous.tokens.length) {
        previous.note = note;
      } else {
        sections.push({ title: titleOf(note), note, tokens: [] });
      }
      last = "comment";
    } else {
      sections.at(-1)?.tokens.push({ name, ...values(squash(value)) });
      last = "token";
    }
  }
  return sections.filter((s) => s.tokens.length);
}

const code = (text: string) => `\`${text.replace(/\|/g, "\\|")}\``;

/** Every token as Markdown: a heading, its note and a table per section. */
export const tokensMarkdown = (sections: Section[]) =>
  sections
    .map((s) =>
      [
        `### ${s.title}`,
        "",
        s.note,
        "",
        "| Token | Light | Dark |",
        "| --- | --- | --- |",
        ...s.tokens.map(
          (t) =>
            `| ${code(t.name)} | ${code(t.light)} | ${t.dark ? code(t.dark) : "same"} |`,
        ),
      ].join("\n"),
    )
    .join("\n\n");
