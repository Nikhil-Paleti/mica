import { describe, expect, it } from "vitest";
import { groups } from "./gallery/registry";
import { guides } from "./guides";
import { meta, robots, sitemap } from "./site";

const pages = [
  {},
  ...guides.map((p) => ({ p: p.id })),
  ...groups.flatMap((g) => [
    { g: g.id },
    ...g.entries.map((e) => ({ c: e.id })),
  ]),
];
const all = pages.map((page) => meta(page, "/mica/"));

describe("docs page details", () => {
  it("gives every page its own title and description", () => {
    expect(new Set(all.map((m) => m.title)).size).toBe(pages.length);
    expect(new Set(all.map((m) => m.description)).size).toBe(pages.length);
  });

  it("keeps descriptions to what search results show", () => {
    for (const m of all) expect(m.description.length).toBeLessThanOrEqual(200);
  });

  it("uses absolute addresses on the published site", () => {
    expect(meta({ c: "button" }, "/mica/").url).toBe(
      "https://nikhil-paleti.github.io/mica/inputs/button/",
    );
    for (const m of all) {
      expect(m.image).toBe("https://nikhil-paleti.github.io/mica/social.png");
    }
  });

  it("lists every page in the sitemap", () => {
    const xml = sitemap("/mica/");
    expect(xml.match(/<loc>/g)).toHaveLength(pages.length);
    for (const m of all) expect(xml).toContain(`<loc>${m.url}</loc>`);
  });

  it("lets every crawler in and points it at the sitemap", () => {
    expect(robots("/mica/")).toBe(
      "User-agent: *\nAllow: /\n\nSitemap: https://nikhil-paleti.github.io/mica/sitemap.xml\n",
    );
  });
});
