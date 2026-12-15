// Renders each docs page to HTML at build time, so it reads with JavaScript
// off and crawlers see every page, plus the files crawlers look for.
// scripts/prerender.mjs writes them.
import { render } from "svelte/server";
import Gallery from "./Gallery.svelte";
import { paths } from "./routes";

export { paths };
export { robots, sitemap } from "./site";
export const page = (address: string) =>
  render(Gallery, { props: { address } });
