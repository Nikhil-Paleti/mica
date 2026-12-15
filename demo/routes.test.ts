import { describe, expect, it } from "vitest";
import { groups } from "./gallery/registry";
import { pageOf, pathOf, paths } from "./routes";

const base = "/mica/";

describe("docs addresses", () => {
  it("gives home, groups and entries a path each", () => {
    expect(pathOf({}, base)).toBe("/mica/");
    expect(pathOf({ g: "inputs" }, base)).toBe("/mica/inputs/");
    expect(pathOf({ c: "button" }, base)).toBe("/mica/inputs/button/");
  });

  it("reads every path back to its page", () => {
    for (const g of groups) {
      expect(pageOf(pathOf({ g: g.id }, base), "", base)).toEqual({ g: g.id });
      for (const e of g.entries) {
        expect(pageOf(pathOf({ c: e.id }, base), "", base)).toEqual({
          c: e.id,
        });
      }
    }
  });

  it("opens links from before addresses", () => {
    expect(pageOf("/mica/", "?c=button&theme=dark", base)).toEqual({
      c: "button",
    });
    expect(pageOf("/mica/", "?g=charts", base)).toEqual({ g: "charts" });
  });

  it("shows home for a path that names no page", () => {
    expect(pageOf("/mica/nope/", "", base)).toEqual({});
    expect(pageOf("/mica/inputs/nope/", "", base)).toEqual({});
    expect(pageOf("/elsewhere/", "", base)).toEqual({});
  });

  it("lists each page once", () => {
    const all = paths(base);
    const entries = groups.flatMap((g) => g.entries).length;
    expect(all).toHaveLength(1 + groups.length + entries);
    expect(new Set(all).size).toBe(all.length);
  });
});
