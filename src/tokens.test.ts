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

// Resolve a token to its light and dark value: a hex, an rgb() with alpha,
// or a var() of another token.
const raw = (name: string) =>
  tokens.match(new RegExp(`${name}:\\s*([^;]+);`))![1]!.trim();
const pick = (value: string, theme: 0 | 1): string => {
  const pair = value.match(/^light-dark\((.+)\)$/);
  if (pair) {
    let depth = 0;
    const inner = pair[1]!;
    for (let i = 0; i < inner.length; i++) {
      if (inner[i] === "(") depth++;
      else if (inner[i] === ")") depth--;
      else if (inner[i] === "," && depth === 0)
        return pick(
          (theme ? inner.slice(i + 1) : inner.slice(0, i)).trim(),
          theme,
        );
    }
  }
  const ref = value.match(/^var\((--mica-[a-z0-9-]+)\)$/);
  return ref ? pick(raw(ref[1]!), theme) : value;
};
type Rgba = [number, number, number, number];
const parse = (color: string): Rgba => {
  const hex = color.match(/^#([0-9a-f]{6})$/i);
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return [n >> 16, (n >> 8) & 255, n & 255, 1];
  }
  const rgb = color.match(/^rgb\((\d+) (\d+) (\d+)(?: \/ ([\d.]+)%)?\)$/);
  if (!rgb) throw new Error(`can't read ${color}`);
  return [+rgb[1]!, +rgb[2]!, +rgb[3]!, rgb[4] ? +rgb[4] / 100 : 1];
};
const luminance = ([r, g, b]: Rgba) => {
  const c = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};
const contrast = (text: string, ground: string, theme: 0 | 1) => {
  const bg = parse(pick(raw(ground), theme));
  const fg = parse(pick(raw(text), theme));
  const mixed: Rgba = [0, 1, 2].map(
    (i) => fg[i]! * fg[3] + bg[i]! * (1 - fg[3]),
  ) as unknown as Rgba;
  const [a, b] = [luminance(mixed), luminance(bg)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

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
    // Every component, in whichever group folder it lives.
    const files = readdirSync(dirname(fileURLToPath(import.meta.url)), {
      recursive: true,
      encoding: "utf8",
    })
      .filter((file) => file.endsWith(".svelte") && !file.includes("fixtures"))
      .map((file) => `./${file}`);
    // A component may also hand a variable of its own to the rows inside it,
    // like ListColumns' --mica-column-gap; those are set with style:.
    const handed = new Set(
      files.flatMap((file) =>
        [...read(file).matchAll(/style:(--mica-[a-z0-9-]+)/g)].map(
          (m) => m[1]!,
        ),
      ),
    );
    const known = [...defined, ...handed];
    for (const file of [...files, "./prose.css"]) {
      for (const name of used(read(file))) {
        expect(known, `${file}: ${name}`).toContain(name);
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

  it("keeps every text color at 4.5:1 or more on the page, surfaces and fills", () => {
    for (const text of ["--mica-text", "--mica-text-2", "--mica-text-3"])
      for (const ground of [
        "--mica-bg",
        "--mica-bg-subtle",
        "--mica-surface",
        "--mica-raised",
        "--mica-muted",
      ])
        for (const theme of [0, 1] as const)
          expect(
            contrast(text, ground, theme),
            `${text} on ${ground}, ${theme ? "dark" : "light"}`,
          ).toBeGreaterThanOrEqual(4.5);
  });

  it("steps the priority grays apart and keeps every ring at 3:1", () => {
    const rings = ["none", "low", "medium", "high", "urgent"].map(
      (level) => `--mica-priority-${level}`,
    );
    for (const theme of [0, 1] as const) {
      const where = theme ? "dark" : "light";
      for (const ring of rings)
        for (const ground of ["--mica-bg", "--mica-surface", "--mica-panel"])
          expect(
            contrast(ring, ground, theme),
            `${ring} on ${ground}, ${where}`,
          ).toBeGreaterThanOrEqual(3);
      // none, low and medium are all gray, so only lightness tells them apart.
      for (const [a, b] of [
        [rings[0]!, rings[1]!],
        [rings[1]!, rings[2]!],
      ] as const)
        expect(
          contrast(a, b, theme),
          `${a} to ${b}, ${where}`,
        ).toBeGreaterThanOrEqual(1.8);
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
  it("has its shadow steps and two line widths", () => {
    for (const name of [
      "--mica-shadow-mini",
      "--mica-shadow-mini-inset",
      "--mica-shadow-card",
      "--mica-shadow-kbd",
      "--mica-shadow-popover",
      "--mica-line-width",
      "--mica-line-width-strong",
    ])
      expect([...defined]).toContain(name);
  });

  it("no longer has the older shadow names, and no component uses them", () => {
    const older = ["--mica-shadow-sm", "--mica-shadow", "--mica-shadow-lg"];
    for (const name of older) expect([...defined]).not.toContain(name);
    const files = readdirSync(dirname(fileURLToPath(import.meta.url)), {
      recursive: true,
      encoding: "utf8",
    }).filter((file) => file.endsWith(".svelte"));
    for (const file of files) {
      for (const name of used(read(`./${file}`))) {
        expect(older, `${file}: ${name}`).not.toContain(name);
      }
    }
  });
});

describe("motion", () => {
  it("traces Material's emphasized curve", () => {
    const points = [
      ...tokens
        .match(/--mica-easing-emphasized: linear\(([^)]+)\)/)![1]!
        .matchAll(/([\d.]+)(?: ([\d.]+)%)?/g),
    ].map(([, y, x], i) => [x ? +x / 100 : i && 1, +y!] as const);
    const traced = (x: number) => {
      const i = Math.max(
        1,
        points.findIndex(([at]) => at >= x),
      );
      const [[x0, y0], [x1, y1]] = [points[i - 1]!, points[i]!];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    };
    // Google's path: M 0,0 C .05,0 .133333,.06 .166666,.4 C .208333,.82 .25,1 1,1
    const bezier = (t: number, a: number, b: number, c: number, d: number) =>
      (1 - t) ** 3 * a +
      3 * (1 - t) ** 2 * t * b +
      3 * (1 - t) * t * t * c +
      t ** 3 * d;
    for (let t = 0; t <= 1; t += 0.02) {
      const first = bezier(t, 0, 0.05, 0.133333, 0.166666);
      const second = bezier(t, 0.166666, 0.208333, 0.25, 1);
      expect(Math.abs(traced(first) - bezier(t, 0, 0, 0.06, 0.4))).toBeLessThan(
        0.012,
      );
      expect(
        Math.abs(traced(second) - bezier(t, 0.4, 0.82, 1, 1)),
      ).toBeLessThan(0.012);
    }
  });

  it("turns every duration off under reduced motion", () => {
    const reduced = tokens.slice(tokens.indexOf("prefers-reduced-motion"));
    const durations = [...defined].filter((n) =>
      n.startsWith("--mica-duration-"),
    );
    expect(durations).toContain("--mica-duration-short1");
    expect(durations).toContain("--mica-duration-fast");
    for (const name of durations) expect(reduced).toContain(`${name}: 0ms`);
  });

  it("still fades what arrives and leaves, and never what repeats", () => {
    const reduced = tokens.slice(tokens.indexOf("prefers-reduced-motion"));
    expect(reduced).toContain("--mica-reduced-fade: 100ms");
    expect(reduced).toContain("--mica-motion: 0");
    expect(reduced).toContain("--mica-enter-scale: 1");
    const files = readdirSync(dirname(fileURLToPath(import.meta.url)), {
      recursive: true,
      encoding: "utf8",
    }).filter((file) => file.endsWith(".svelte"));
    for (const file of files) {
      const source = read(`./${file}`);
      for (const [animation] of source.matchAll(/animation: [^;]+;/g)) {
        if (animation.includes("infinite"))
          expect(animation, file).not.toContain("--mica-reduced-fade");
        else if (animation.includes("--mica-duration-"))
          expect(animation, file).toContain("--mica-reduced-fade");
      }
    }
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
    const licenses = [
      "fonts/GoogleSansFlex-OFL.txt",
      "fonts/GoogleSansCode-OFL.txt",
    ];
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
    expect(fonts).toContain('font-family: "Google Sans Flex"');
    expect(fonts).toContain('font-family: "Google Sans Code"');
    expect(tokens).toMatch(/--mica-font-web:\s*"Google Sans Flex"/);
    expect(tokens).toMatch(/--mica-font-mono:\s*"Google Sans Code"/);
  });

  it("sets one sans face on every screen", () => {
    expect(tokens.match(/--mica-font-sans:[^;]*;/g)).toEqual([
      "--mica-font-sans: var(--mica-font-web);",
    ]);
  });
});

describe("component sizes", () => {
  // Sizes components draw with, at the sizes they had before they were
  // tokens. A change here is a visual change.
  const sizes: Record<string, string> = {
    "--mica-icon-xl": "24px",
    "--mica-chip-sm": "20px",
    "--mica-chip-md": "24px",
    "--mica-dot-sm": "6px",
    "--mica-dot-md": "8px",
    "--mica-check-sm": "16px",
    "--mica-check-md": "20px",
    "--mica-tile-xs": "20px",
    "--mica-tile-sm": "28px",
    "--mica-tile-md": "36px",
    "--mica-tile-lg": "40px",
    "--mica-tile-xl": "52px",
    "--mica-popover-sm": "240px",
    "--mica-popover-md": "320px",
    "--mica-menu-min-width": "220px",
    "--mica-menu-item": "44px",
    "--mica-menu-max-height": "100vh",
    "--mica-combobox-min-width": "180px",
    "--mica-combobox-max-width": "360px",
    "--mica-combobox-max-height": "286px",
    "--mica-board-column-width": "264px",
    "--mica-board-column-min-width": "200px",
    "--mica-tree-indent": "24px",
    "--mica-list-item": "56px",
    "--mica-list-item-two-line": "72px",
    "--mica-tab-bar-height": "64px",
    "--mica-tab-bar-action": "56px",
  };

  it("defines them at their sizes", () => {
    for (const [name, value] of Object.entries(sizes)) {
      const found = new RegExp(`${name}:\\s*([^;]+);`).exec(tokens);
      expect(found?.[1], name).toBe(value);
    }
  });

  it("has the components draw with them", () => {
    const uses: Record<string, string[]> = {
      "./display/Badge.svelte": ["--mica-chip-md", "--mica-dot-md"],
      "./display/Kbd.svelte": ["--mica-chip-sm", "--mica-chip-md"],
      "./inputs/Checkbox.svelte": ["--mica-check-sm", "--mica-checkbox"],
      "./inputs/RadioGroup.svelte": ["--mica-check-md"],
      "./icons/IconChip.svelte": [
        "--mica-tile-xs",
        "--mica-tile-sm",
        "--mica-tile-xl",
      ],
      "./icons/AppMark.svelte": ["--mica-tile-sm", "--mica-tile-lg"],
      "./overlays/Popover.svelte": ["--mica-popover-sm", "--mica-popover-md"],
      "./utils/menu.css": ["--mica-menu-item"],
      "./overlays/Menu.svelte": [
        "--mica-menu-min-width",
        "--mica-menu-max-height",
      ],
      "./inputs/Combobox.svelte": [
        "--mica-combobox-min-width",
        "--mica-combobox-max-height",
      ],
      "./lists/Board.svelte": [
        "--mica-board-column-width",
        "--mica-board-column-min-width",
      ],
      "./navigation/TabBar.svelte": [
        "--mica-tab-bar-height",
        "--mica-tab-bar-action",
      ],
      "./lists/RowCore.svelte": ["--mica-tree-indent"],
      "./lists/ColumnRow.svelte": ["--mica-tree-indent"],
    };
    for (const [file, names] of Object.entries(uses))
      for (const name of names)
        expect(read(file), `${file}: ${name}`).toContain(`var(${name})`);
  });

  it("styles every scrollbar from the scrollbar tokens", () => {
    for (const name of [
      "--mica-scrollbar-width",
      "--mica-scrollbar-thumb",
      "--mica-scrollbar-thumb-hover",
      "--mica-scrollbar-track",
    ])
      expect(used(base), name).toContain(name);
    expect(base).toMatch(/:where\(\*\) \{[^}]*scrollbar-width:/);
    expect(base).toMatch(/:where\(:hover\) \{[^}]*scrollbar-color:/);
    // Material's bar needs both back at auto: Chrome ignores it otherwise.
    const drawn = base.slice(base.indexOf("(::-webkit-scrollbar)"));
    expect(drawn).toMatch(
      /:where\(\*\) \{\s*scrollbar-width: auto;\s*scrollbar-color: auto;/,
    );
    expect(drawn).toMatch(/-thumb \{[^}]*var\(--mica-scrollbar-thumb\)/);
    // A 4px thumb: an 8px strip, less 2px of clear border on each side.
    expect(base).toMatch(/--scrollbar-size \{[^}]*initial-value: 8px;/);
    expect(drawn).toMatch(/-thumb \{[^}]*border: 2px solid transparent;/);
  });
});
