// What each docs page tells search engines, link previews and agents: its
// title, a description and its address, from the same registry as the pages.
import pkg from "../package.json";
import { groups } from "./gallery/registry";
import { guides } from "./guides";
import { origin } from "./links";
import { pathOf, paths, type Page } from "./routes";

export { origin, repo } from "./links";

/** mica in one sentence, from package.json. */
export const summary = pkg.description;
/** How to install this version and start using it. */
export const install = `npm install github:Nikhil-Paleti/mica#v${pkg.version}`;
export const setup = [
  'import "mica/tokens.css";',
  'import "mica/base.css";',
  'import { Button, TextField } from "mica";',
].join("\n");

const list = (names: string[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : (names[0] ?? "");

export function meta(page: Page, base = import.meta.env.BASE_URL) {
  const url = `${origin}${pathOf(page, base)}`;
  const image = `${origin}${base}social.png`;
  const group = groups.find(
    (g) => g.id === page.g || g.entries.some((e) => e.id === page.c),
  );
  const entry = group?.entries.find((e) => e.id === page.c);
  const guide = guides.find((p) => p.id === page.p);
  if (group && entry) {
    const names = list(entry.components) || entry.name;
    return {
      title: `${entry.name} · ${group.name} · mica`,
      description: `${names} in mica, a design system for Svelte 5: live demos in light and dark${entry.components.length ? ", a usage snippet and every prop" : ""}.`,
      url,
      image,
    };
  }
  if (group) {
    return {
      title: `${group.name} · mica`,
      description: `${group.name} in mica, a design system for Svelte 5. ${group.about}`,
      url,
      image,
    };
  }
  if (guide) {
    return {
      title: `${guide.name} · mica`,
      description: `${guide.about.replace(/\.$/, "")}, in mica, a design system for Svelte 5.`,
      url,
      image,
    };
  }
  return {
    title: "mica: a design system for Svelte 5",
    description: summary,
    url,
    image,
  };
}

/** Every page's address, for search engines and agents. */
export const sitemap = (base = import.meta.env.BASE_URL) =>
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...paths(base).map((path) => `  <url><loc>${origin}${path}</loc></url>`),
    "</urlset>",
    "",
  ].join("\n");

/** Lets every crawler, AI crawlers included, read the whole site. */
export const robots = (base = import.meta.env.BASE_URL) =>
  `User-agent: *\nAllow: /\n\nSitemap: ${origin}${base}sitemap.xml\n`;
