// The docs site as Markdown, for agents and anyone who'd rather read text: a
// .md twin of each group and entry page, built from the same registry and
// props as the HTML pages, so the two can't drift apart.
import type { ComponentDoc } from "./docs/props";
import { restNote, usage } from "./docs/usage";
import { groups, type Entry, type Group } from "./gallery/registry";
import { pathOf } from "./routes";
import { meta, origin } from "./site";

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
  const rest = restNote(doc);
  if (rest) lines.push("", rest);
  return lines.join("\n");
}

const heading = (title: string, description: string, page: string) =>
  [`# ${title}`, "", `> ${description}`, "", `Page: ${page}`].join("\n");

/** An entry page as Markdown: its components' usage and props. */
export function entryMarkdown(
  entry: Entry,
  docs: ComponentDoc[],
  base = import.meta.env.BASE_URL,
) {
  const about = meta({ c: entry.id }, base);
  const parts = [heading(entry.name, about.description, about.url)];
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
) =>
  groups.flatMap((g) => [
    {
      path: markdownPath(pathOf({ g: g.id }, base)),
      text: groupMarkdown(g, base),
    },
    ...g.entries.map((e) => ({
      path: markdownPath(pathOf({ c: e.id }, base)),
      text: entryMarkdown(e, docs, base),
    })),
  ]);
