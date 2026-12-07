import { describe, expect, it } from "vitest";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");
const tokens = read("./tokens.css");
const base = read("./base.css");
const fonts = read("./fonts.css");

const defined = new Set(
  [...tokens.matchAll(/^\s*(--mica-[a-z0-9-]+):/gm)].map((m) => m[1]!),
);

function used(css: string): string[] {
  return [...css.matchAll(/var\((--mica-[a-z0-9-]+)/g)].map((m) => m[1]!);
}

describe("tokens", () => {
  it("has a 12-step gray scale", () => {
    for (let i = 1; i <= 12; i++)
      expect([...defined]).toContain(`--mica-gray-${i}`);
    expect([...defined]).not.toContain("--mica-gray-13");
  });

  it("only references tokens that exist", () => {
    for (const name of [...used(tokens), ...used(base)]) {
      expect([...defined], name).toContain(name);
    }
  });

  it("only gives components and prose.css tokens that exist", () => {
    const files = readdirSync(
      join(dirname(fileURLToPath(import.meta.url)), "lib"),
    )
      .filter((file) => file.endsWith(".svelte"))
      .map((file) => `./lib/${file}`);
    for (const file of [...files, "./prose.css"]) {
      for (const name of used(read(file))) {
        expect([...defined], `${file}: ${name}`).toContain(name);
      }
    }
  });

  it("gives every theme-dependent color a light and a dark value", () => {
    // Colors are either one value for both themes or light-dark(light, dark),
    // and each light-dark() takes exactly two top-level arguments.
    const values = [...tokens.matchAll(/--mica-[a-z0-9-]+:([^;]+);/g)].map(
      (m) => m[1]!,
    );
    for (const value of values) {
      let from = value.indexOf("light-dark(");
      while (from !== -1) {
        let depth = 0;
        let commas = 0;
        let i = from + "light-dark(".length;
        for (; i < value.length; i++) {
          const c = value[i];
          if (c === "(") depth++;
          else if (c === ")" && depth-- === 0) break;
          else if (c === "," && depth === 0) commas++;
        }
        expect(commas, value).toBe(1);
        from = value.indexOf("light-dark(", i);
      }
    }
  });

  it("defines every size, weight, leading and type role apps use", () => {
    const names = [
      ...["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl"].map(
        (n) => `--mica-font-size-${n}`,
      ),
      ...["regular", "medium", "semibold", "bold"].map(
        (n) => `--mica-weight-${n}`,
      ),
      ...["none", "tight", "snug", "relaxed"].map((n) => `--mica-leading-${n}`),
      "--mica-leading",
      ...["tighter", "tight", "normal", "wide"].map(
        (n) => `--mica-tracking-${n}`,
      ),
      ...[
        "caption",
        "small",
        "body",
        "body-lg",
        "label",
        "h4",
        "h3",
        "h2",
        "h1",
        "display",
        "code",
      ].map((n) => `--mica-type-${n}`),
    ];
    for (const name of names) expect([...defined], name).toContain(name);
  });
});

describe("state colors", () => {
  it("gives danger, ok and warn the same set of shades", () => {
    for (const state of ["danger", "ok", "warn"])
      for (const shade of ["", "-solid", "-text", "-soft"])
        expect([...defined]).toContain(`--mica-${state}${shade}`);
  });
});

describe("label colors", () => {
  it("has a dot and a soft background for every hue", () => {
    const hues = [
      "gray",
      "red",
      "orange",
      "amber",
      "green",
      "teal",
      "blue",
      "purple",
      "pink",
    ];
    for (const hue of hues) {
      expect([...defined]).toContain(`--mica-label-${hue}`);
      expect([...defined]).toContain(`--mica-label-${hue}-soft`);
    }
  });
});

describe("elevation", () => {
  it("has three shadow steps and two line widths", () => {
    for (const name of [
      "--mica-shadow-sm",
      "--mica-shadow",
      "--mica-shadow-lg",
      "--mica-line-width",
      "--mica-line-width-strong",
    ])
      expect([...defined]).toContain(name);
  });
});

describe("motion", () => {
  it("turns every duration off under reduced motion", () => {
    const reduced = tokens.slice(tokens.indexOf("prefers-reduced-motion"));
    const durations = [...defined].filter((n) =>
      n.startsWith("--mica-duration-"),
    );
    expect(durations).toEqual([
      "--mica-duration-fast",
      "--mica-duration-base",
      "--mica-duration-slow",
    ]);
    for (const name of durations) expect(reduced).toContain(`${name}: 0ms`);
  });
});

describe("layers", () => {
  it("stacks layers in the order the guidelines give", () => {
    const order = [
      "panel",
      "sticky",
      "sidebar",
      "dialog",
      "popover",
      "toast",
      "tooltip",
    ];
    const z = order.map((name) => {
      const m = tokens.match(new RegExp(`--mica-z-${name}: (\\d+);`));
      expect(m, name).not.toBeNull();
      return Number(m![1]);
    });
    expect(z).toEqual([...z].sort((a, b) => a - b));
    expect(new Set(z).size).toBe(z.length);
  });
});

describe("sizes", () => {
  it("has icon sizes and layout widths", () => {
    for (const name of [
      "--mica-icon-sm",
      "--mica-icon-md",
      "--mica-icon-lg",
      "--mica-icon-stroke",
      "--mica-sidebar-width",
      "--mica-header-height",
      "--mica-content-width",
      "--mica-page-width",
    ])
      expect([...defined]).toContain(name);
  });
});

describe("fonts", () => {
  it("ships every font file it references, with its license", () => {
    const files = [...fonts.matchAll(/url\("\.\/(fonts\/[^"]+)"\)/g)].map(
      (m) => m[1]!,
    );
    expect(files.length).toBeGreaterThan(0);
    // A variable path keeps Vite from rewriting new URL() into an asset URL.
    const licenses = ["fonts/Geist-OFL.txt", "fonts/GeistMono-OFL.txt"];
    for (const file of [...files, ...licenses]) {
      expect(existsSync(new URL(file, import.meta.url)), file).toBe(true);
    }
  });

  it("loads nothing from outside the package", () => {
    for (const css of [tokens, base, fonts]) {
      expect(css).not.toMatch(/url\(\s*["']?(https?:)?\/\//);
      expect(css).not.toMatch(/@import\s+(url\()?["']?(https?:)?\/\//);
    }
  });

  it("is imported by base.css", () => {
    expect(base).toContain('@import "./fonts.css";');
  });

  it("names the families the font stacks lead with", () => {
    expect(fonts).toContain('font-family: "Geist Variable"');
    expect(fonts).toContain('font-family: "Geist Mono Variable"');
    expect(tokens).toMatch(/--mica-font-sans:\s*"Geist Variable"/);
    expect(tokens).toMatch(/--mica-font-mono:\s*"Geist Mono Variable"/);
  });
});
