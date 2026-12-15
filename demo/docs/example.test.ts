import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { example } from "./example";

const demo = `<script lang="ts">
  import { Button } from "../../src";
  import { extraIcons } from "../../src/icons/extra";
  import Section from "./Section.svelte";
</script>

<Section
  title="Button"
  note="Variants."
>
  <div class="v3-row">
    <Button>Save</Button>
  </div>
</Section>

<Section title="Second">
  <p class="v3-muted">Note</p>
</Section>
`;

describe("example", () => {
  const out = example(demo);

  it("imports from mica", () => {
    expect(out).toContain(`import { Button } from "mica";`);
    expect(out).toContain(`import { extraIcons } from "mica/icons/extra";`);
    expect(out).not.toContain("../../src");
  });

  it("drops the gallery caption and dedents what was in it", () => {
    expect(out).not.toContain("Section");
    expect(out).toContain(
      `<div class="demo-row">\n  <Button>Save</Button>\n</div>`,
    );
    expect(out).toContain(`<p class="demo-muted">Note</p>`);
  });

  it("defines the layout classes it uses, and only those", () => {
    expect(out).toContain(".demo-row {\n    display: flex;");
    expect(out).toContain(".demo-muted {");
    expect(out).not.toContain(".demo-stack");
    expect(out.trimEnd().endsWith("</style>")).toBe(true);
  });

  it("keeps the first copy of a demo the gallery shows twice", () => {
    const out = example(`<script lang="ts">
  import { Toaster } from "../../src";
  import { getPane } from "./pane";

  const pane = getPane();

  function onkeydown() {
    if (!pane.primary) return;
    open = true;
  }
</script>

{#if pane.primary}<Toaster />{/if}
`);
    expect(out).not.toMatch(/pane/i);
    expect(out).toContain("function onkeydown() {\n    open = true;\n  }");
    expect(out).toContain("\n<Toaster />\n");
  });

  it("adds to a style block that is already there", () => {
    const styled = example(
      `<div class="v3-stack"></div>\n\n<style>\n  .x {\n    color: red;\n  }\n</style>\n`,
    );
    expect(styled.match(/<style>/g)).toHaveLength(1);
    expect(styled).toContain("<style>\n  .demo-stack {");
  });

  it("leaves every gallery demo free of gallery-only imports", () => {
    const dir = join(dirname(fileURLToPath(import.meta.url)), "../gallery");
    for (const file of readdirSync(dir).filter((f) =>
      f.endsWith("Demo.svelte"),
    )) {
      const out = example(readFileSync(join(dir, file), "utf8"));
      expect(out, file).not.toMatch(
        /<\/?Section\b|v3-|\.\.\/\.\.\/src|\bpane\b/,
      );
      // Imports only from mica and Svelte, so it runs when pasted.
      for (const [, from] of out.matchAll(/^\s*import [^"]*"([^"]+)";$/gm))
        expect(from, file).toMatch(/^(mica|svelte)(\/|$)/);
      // Its own <style> is scoped, so a layout class on a component would
      // do nothing once pasted.
      expect(out, file).not.toMatch(/<[A-Z][\w.]*\b[^>]*\bclass="[^"]*demo-/);
    }
  });
});
