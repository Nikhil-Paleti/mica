// Renders each docs page to HTML at build time, so it reads with JavaScript
// off and crawlers see every page, plus the files crawlers look for.
// scripts/prerender.mjs writes them.
import { render } from "svelte/server";
import docs from "virtual:mica-props";
import Gallery from "./Gallery.svelte";
import { markdownFiles } from "./markdown";
import { paths } from "./routes";

export { paths };
export { robots, sitemap } from "./site";
export const page = (address: string) =>
  render(Gallery, { props: { address } });

/** The .md twin of each group and entry page. */
export const markdown = (base: string) => markdownFiles(docs, base);
