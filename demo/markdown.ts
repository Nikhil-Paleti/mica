// The docs site as Markdown, for agents and anyone who'd rather read text: a
// .md twin of each group and entry page, built from the same registry and
// props as the HTML pages, so the two can't drift apart.
import { keyboard } from "./docs/keyboard";
import { touch } from "./docs/touch";
import type { ComponentDoc } from "./docs/props";
import { restNote, usage } from "./docs/usage";
import { groups, type Entry, type Group } from "./gallery/registry";
import { guides } from "./guides";
import { pathOf } from "./routes";
import { install, meta, origin, repo, setup, summary } from "./site";

/** A page's .md twin: /inputs/button/ becomes /inputs/button.md. */
export const markdownPath = (path: string) => `${path.replace(/\/$/, "")}.md`;

// In a table cell a pipe ends the cell, even inside code.
const cell = (text: string) => text.replace(/\|/g, "\\|").replace(/\n/g, " ");

/** One component's usage snippet and props table. */
export function component(doc: ComponentDoc) {
  const lines = [`## ${doc.name}`, "", "```svelte", usage(doc), "```", ""];
  if (doc.props.length) {
    lines.push(
      "| Prop | Type | Default | Description |",
      "| --- | --- | --- | --- |",
    );
    for (const prop of doc.props) {
      const flags = [
        prop.required && "required",
        prop.bindable && "bindable",
      ].filter(Boolean);
      const name = `\`${prop.name}\`${flags.length ? ` (${flags.join(", ")})` : ""}`;
      const fallback = prop.default ? `\`${cell(prop.default)}\`` : "";
      lines.push(
        `| ${name} | \`${cell(prop.type)}\` | ${fallback} | ${cell(prop.doc ?? "")} |`,
      );
    }
  } else {
    lines.push("No props.");
  }
  const rest = restNote(doc, (tag) => `\`${tag}\``);
  if (rest) lines.push("", rest);
  const keys = keyboard[doc.name];
  if (keys) {
    lines.push(
      "",
      "### Keyboard",
      "",
      "| Keys | What they do |",
      "| --- | --- |",
    );
    for (const [press, does] of keys)
      lines.push(`| \`${cell(press)}\` | ${cell(does)} |`);
  }
  const gestures = touch[doc.name];
  if (gestures) {
    lines.push(
      "",
      "### Pointer and touch",
      "",
      "| Gesture | What it does |",
      "| --- | --- |",
    );
    for (const [gesture, does] of gestures)
      lines.push(`| ${cell(gesture)} | ${cell(does)} |`);
  }
  return lines.join("\n");
}

const heading = (title: string, description: string, page: string) =>
  [`# ${title}`, "", `> ${description}`, "", `Page: ${page}`].join("\n");

/**
 * An entry page as Markdown: its example, if it has one, then its
 * components' usage and props.
 */
export function entryMarkdown(
  entry: Entry,
  docs: ComponentDoc[],
  base = import.meta.env.BASE_URL,
  example?: string,
) {
  const about = meta({ c: entry.id }, base);
  const parts = [heading(entry.name, about.description, about.url)];
  if (example)
    parts.push(
      ["## Example", "", "```svelte", example.trimEnd(), "```"].join("\n"),
    );
  for (const name of entry.components) {
    const doc = docs.find((d) => d.name === name);
    if (doc) parts.push(component(doc));
  }
  return `${parts.join("\n\n")}\n`;
}

/** A group page as Markdown: what's in it, with a link to each entry. */
export function groupMarkdown(group: Group, base = import.meta.env.BASE_URL) {
  const about = meta({ g: group.id }, base);
  const items = group.entries.map(
    (e) => `- [${e.name}](${origin}${markdownPath(pathOf({ c: e.id }, base))})`,
  );
  return `${heading(group.name, about.description, about.url)}\n\n${items.join("\n")}\n`;
}

/** Every .md twin, by its path under the site's root. */
export const markdownFiles = (
  docs: ComponentDoc[],
  base = import.meta.env.BASE_URL,
  examples: Record<string, string> = {},
) =>
  groups.flatMap((g) => [
    {
      path: markdownPath(pathOf({ g: g.id }, base)),
      text: groupMarkdown(g, base),
    },
    ...g.entries.map((e) => ({
      path: markdownPath(pathOf({ c: e.id }, base)),
      text: entryMarkdown(e, docs, base, examples[e.id]),
    })),
  ]);

// What an agent needs before any one component: how to install mica, set it
// up and change a component.
const start = () =>
  [
    "# mica",
    "",
    `> ${summary}`,
    "",
    "mica is not on the npm registry. Install it from a GitHub tag, import its CSS once, then import components from `mica` or from a group such as `mica/inputs`:",
    "",
    "```sh",
    install,
    "```",
    "",
    "```js",
    setup,
    "```",
    "",
    "Every component passes extra attributes to its outer element and takes `class` (a string, array or object) and `bind:ref`. Its styles sit in `@layer mica`, so an app's own CSS wins without `!important`. Light and dark follow the system, or `data-theme` on any element.",
  ].join("\n");

const docsLink = (file: string) => `${repo}/blob/main/${file}`;

/** llms.txt: what mica is, how to start and where each page's Markdown is. */
export function llms(base = import.meta.env.BASE_URL) {
  const sections = groups.map((g) => {
    const items = g.entries.map((e) => {
      const shows =
        e.components.length && e.components.join() !== e.name
          ? `: ${e.components.join(", ")}`
          : "";
      return `- [${e.name}](${origin}${markdownPath(pathOf({ c: e.id }, base))})${shows}`;
    });
    return [`## ${g.name}`, "", g.about, "", ...items].join("\n");
  });
  return `${[
    start(),
    [
      "## Docs",
      "",
      `- [Everything in one file](${origin}${base}llms-full.txt): every component's example, usage and props`,
      ...guides.map(
        (p) =>
          `- [${p.name}](${origin}${markdownPath(pathOf({ p: p.id }, base))}): ${p.about}`,
      ),
      `- [Versioning](${docsLink("docs/versioning.md")}): semantic versioning, pinning a tag and upgrading`,
    ].join("\n"),
    ...sections,
    [
      "## Optional",
      "",
      `- [Changelog](${docsLink("CHANGELOG.md")})`,
      `- [Source](${repo})`,
    ].join("\n"),
  ].join("\n\n")}\n`;
}

// One level down, so a page's # title sits under its group's # heading.
const demote = (text: string) => {
  let code = false;
  return text
    .split("\n")
    .map((line) => {
      if (line.startsWith("```")) code = !code;
      return !code && line.startsWith("#") ? `#${line}` : line;
    })
    .join("\n");
};

/**
 * llms-full.txt: the start, the guides (their Markdown by id), then every
 * entry page's Markdown by group, with its example (by entry id).
 */
export function llmsFull(
  docs: ComponentDoc[],
  base = import.meta.env.BASE_URL,
  guideText: Record<string, string> = {},
  examples: Record<string, string> = {},
) {
  const written = guides.flatMap((p) => guideText[p.id]?.trimEnd() ?? []);
  const sections = groups.map((g) =>
    [
      `# ${g.name}`,
      "",
      g.about,
      ...g.entries.map(
        (e) =>
          `\n${demote(entryMarkdown(e, docs, base, examples[e.id])).trimEnd()}`,
      ),
    ].join("\n"),
  );
  return `${[start(), ...written, ...sections].join("\n\n")}\n`;
}
