// Every docs page has its own address under the site's base: "" for home,
// "inputs/" for a group, "inputs/button/" for an entry and "guidelines/" for
// a guide. Links from before addresses, ?g=<group> and ?c=<entry>, still
// open the same page.
import { groups } from "./gallery/registry";
import { guides } from "./guides";

/** The page shown: an entry (c), a group (g), a guide (p) or, with none, home. */
export type Page = { c?: string; g?: string; p?: string };

const groupOf = (c: string) =>
  groups.find((g) => g.entries.some((e) => e.id === c));

/** A page's path, starting with the base: "/", "/inputs/", "/inputs/button/". */
export function pathOf(page: Page, base = import.meta.env.BASE_URL) {
  const home = groupOf(page.c ?? "");
  if (page.c && home) return `${base}${home.id}/${page.c}/`;
  if (page.g && groups.some((g) => g.id === page.g)) return `${base}${page.g}/`;
  if (page.p && guides.some((p) => p.id === page.p)) return `${base}${page.p}/`;
  return base;
}

/** The page an address shows. A path that names no page shows home. */
export function pageOf(
  pathname: string,
  search = "",
  base = import.meta.env.BASE_URL,
): Page {
  const query = new URLSearchParams(search);
  const c = query.get("c");
  const g = query.get("g");
  if (c && groupOf(c)) return { c };
  if (g && groups.some((group) => group.id === g)) return { g };
  const rest = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  const [first, second] = rest.split("/").filter(Boolean);
  if (second === undefined && guides.some((p) => p.id === first))
    return { p: first };
  const group = groups.find((g) => g.id === first);
  if (!group) return {};
  if (second === undefined) return { g: group.id };
  return group.entries.some((e) => e.id === second) ? { c: second } : {};
}

/** Every page's path, for building each one ahead of time. */
export const paths = (base = import.meta.env.BASE_URL) => [
  pathOf({}, base),
  ...guides.map((p) => pathOf({ p: p.id }, base)),
  ...groups.flatMap((g) => [
    pathOf({ g: g.id }, base),
    ...g.entries.map((e) => pathOf({ c: e.id }, base)),
  ]),
];
