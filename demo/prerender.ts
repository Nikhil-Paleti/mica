// Renders each docs page to HTML at build time, so it reads with JavaScript
// off and crawlers see every page. scripts/prerender.mjs writes the files.
import { render } from "svelte/server";
import Gallery from "./Gallery.svelte";
import { paths } from "./routes";

export { paths };
export const page = (address: string) =>
  render(Gallery, { props: { address } });
