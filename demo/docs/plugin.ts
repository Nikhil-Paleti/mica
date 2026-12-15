// Serves the props of every component to the docs site as
// `virtual:mica-props`, read fresh from src/ and reloaded when it changes,
// and the guides in docs/ as `virtual:mica-guides`: each one's HTML for its
// page and its Markdown for agents, with links pointing into the site.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";
import type { Plugin } from "vite";
import { guides, relink, slug } from "../guides.ts";
import { origin } from "../links.ts";
import { readAll, sources } from "./props.ts";

const id = "virtual:mica-props";
const src = fileURLToPath(new URL("../../src", import.meta.url));

export const micaProps = (): Plugin => ({
  name: "mica-props",
  resolveId: (source) => (source === id ? `\0${id}` : undefined),
  load(loaded) {
    if (loaded !== `\0${id}`) return;
    for (const file of sources(src)) this.addWatchFile(file);
    return `export default ${JSON.stringify(readAll(src))};`;
  },
});

const guidesId = "virtual:mica-guides";

export const micaGuides = (): Plugin => {
  let base = "/";
  const marked = new Marked({
    renderer: {
      heading({ tokens, depth, text }) {
        const html = this.parser.parseInline(tokens);
        return `<h${depth} id="${slug(text)}">${html}</h${depth}>\n`;
      },
    },
  });
  return {
    name: "mica-guides",
    configResolved: (config) => {
      base = config.base;
    },
    resolveId: (source) => (source === guidesId ? `\0${guidesId}` : undefined),
    load(loaded) {
      if (loaded !== `\0${guidesId}`) return;
      const docsDir = fileURLToPath(new URL("../../docs", import.meta.url));
      const out: Record<string, { html: string; markdown: string }> = {};
      for (const guide of guides) {
        const file = `${docsDir}/${guide.file}`;
        this.addWatchFile(file);
        const source = readFileSync(file, "utf8");
        out[guide.id] = {
          html: marked.parse(relink(source, (id) => `${base}${id}/`)) as string,
          markdown: relink(source, (id) => `${origin}${base}${id}.md`),
        };
      }
      return `export default ${JSON.stringify(out)};`;
    },
  };
};
