// Renders each docs page to HTML at build time, so it reads with JavaScript
// off and crawlers see every page, plus the files crawlers look for.
// scripts/prerender.mjs writes them.
import { render } from "svelte/server";
import guideFiles from "virtual:mica-guides";
import docs from "virtual:mica-props";
import { examples } from "./examples";
import Gallery from "./Gallery.svelte";
import { guides } from "./guides";
import { llms, llmsFull, markdownFiles, markdownPath } from "./markdown";
import { pathOf, paths } from "./routes";

export { paths };
export { robots, sitemap } from "./site";
export const page = (address: string) =>
  render(Gallery, { props: { address } });

const guideText = Object.fromEntries(
  Object.entries(guideFiles).map(([id, guide]) => [id, guide.markdown]),
);

/** The .md twin of each guide, group and entry page. */
export const markdown = (base: string) => [
  ...guides.map((p) => ({
    path: markdownPath(pathOf({ p: p.id }, base)),
    text: guideText[p.id],
  })),
  ...markdownFiles(docs, base, examples),
];
export { llms };
/** The guides and every entry page's Markdown, with examples, in one file. */
export const full = (base: string) => llmsFull(docs, base, guideText, examples);
