import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const read = (file: string) => readFileSync(join(here, file), "utf8");
const base = read("base.css");
const rule = (selector: string) =>
  base.match(
    new RegExp(`${selector.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`),
  )?.[1] ?? "";

describe("the app frame", () => {
  it("fills the screen with the frame color and spaces the panels", () => {
    const frame = rule(".mica-frame");
    expect(frame).toContain("background: var(--mica-frame)");
    expect(frame).toContain("gap: var(--mica-frame-gap)");
    expect(frame).toContain("padding: var(--mica-frame-gap)");
    expect(frame).toContain("--mica-panel-radius: var(--mica-shape-large)");
  });

  it("lets a sidebar sit on the frame, but not an overlay one", () => {
    const sidebar = rule(".mica-frame .mica-sidebar:not(.overlay)");
    expect(sidebar).toContain("--mica-sidebar-bg: transparent");
    expect(sidebar).toContain("--mica-sidebar-line: transparent");
  });

  it("is read by Sidebar and Panel", () => {
    expect(read("navigation/Sidebar.svelte")).toContain(
      "background: var(--mica-sidebar-bg)",
    );
    const panel = read("layout/Panel.svelte");
    expect(panel).toContain("border-radius: var(--mica-panel-radius)");
    expect(panel).toContain("background: var(--mica-panel)");
  });

  it("sets a SplitView's docked SidePanel on the frame as its own Panel", () => {
    const split = read("layout/SplitView.svelte");
    expect(split).toMatch(
      /:global\(\.mica-frame\) > \.mica-split-view\.open \{\s*grid-template-columns: minmax\(0, 1fr\) var\(--mica-frame-gap\) var\(--panel\);/,
    );
    // Beside the page its column slides open and closed, but follows a drag.
    expect(split).toMatch(
      /\.docked:not\(:has\(> \.mica-split-view-handle:active\)\) \{\s*transition: grid-template-columns/,
    );
    const side = read("layout/SidePanel.svelte");
    const rule = side.match(
      /:global\(\.mica-frame > \.mica-split-view\)\s+\.mica-side-panel\s+:global\(\.mica-side-panel-panel\) \{([^}]*)\}/,
    )![1]!;
    expect(rule).toContain("border-radius: var(--mica-panel-radius)");
    expect(rule).toContain("background: var(--mica-panel)");
  });

  it("stacks the pages over a TabBar set in the frame, in the layout", () => {
    expect(rule(".mica-frame:has(> .mica-tab-bar)")).toContain(
      "flex-direction: column",
    );
    expect(rule(".mica-frame > .mica-tab-bar.floating")).toContain(
      "position: static",
    );
    expect(base).toMatch(
      /\.mica-frame > \.mica-tab-bar \{\s*padding:[^}]*env\(safe-area-inset-bottom\)/,
    );
  });

  it("drops a panel's edge on a phone and fades a page above a TabBar", () => {
    const panel = read("layout/Panel.svelte");
    const phone = panel.slice(panel.indexOf("@media (max-width: 639.98px)"));
    expect(phone).toMatch(
      /:global\(\.mica-frame\) \.mica-panel \{\s*border-width: 0;/,
    );
    expect(phone).toMatch(
      /\.mica-frame:has\(> \.mica-tab-bar\)\s+\.mica-panel-body:not\(\.mica-panel-body \.mica-panel-body\)/,
    );
    expect(phone).toContain("calc(100% - var(--mica-frame-fade))");
  });
});
