import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readAll } from "./docs/props";
import { groups } from "./gallery/registry";
import { guides } from "./guides";
import { llms, llmsFull, markdownFiles, markdownPath } from "./markdown";
import { paths } from "./routes";

const src = join(dirname(fileURLToPath(import.meta.url)), "../src");
const docs = readAll(src);
const files = markdownFiles(docs, "/mica/");
const file = (path: string) => files.find((f) => f.path === path)!.text;

describe("Markdown twins of the docs pages", () => {
  it("has one for each group and entry page", () => {
    const guidePaths = guides.map((p) => `/mica/${p.id}/`);
    const pages = paths("/mica/").filter(
      (p) => p !== "/mica/" && !guidePaths.includes(p),
    );
    expect(files.map((f) => f.path).sort()).toEqual(
      pages.map(markdownPath).sort(),
    );
  });

  it("gives an entry its usage and every prop of its components", () => {
    const button = file("/mica/inputs/button.md");
    expect(button).toMatch(
      /^# Button\n\n> .+\n\nPage: https:\/\/.+\/mica\/inputs\/button\/\n/,
    );
    expect(button).toContain('import { Button } from "mica/inputs";');
    const doc = docs.find((d) => d.name === "Button")!;
    for (const prop of doc.props)
      expect(button).toContain(`| \`${prop.name}\``);
    expect(button).toContain("go to its `<button>` or `<a>`.");
  });

  it("covers every component the docs site shows", () => {
    const all = files.map((f) => f.text).join("\n");
    for (const name of groups.flatMap((g) =>
      g.entries.flatMap((e) => e.components),
    ))
      expect(all).toContain(`\n## ${name}\n`);
  });

  it("keeps every table row as wide as its header", () => {
    const cells = (row: string) =>
      row.replace(/\\\|/g, "").split("|").length - 2;
    for (const { text } of files) {
      let width = 0;
      for (const line of text.split("\n")) {
        if (!line.startsWith("| ")) width = 0;
        else if (!width) width = cells(line);
        else expect(cells(line), line).toBe(width);
      }
    }
  });

  it("lists a component's keys under its props", () => {
    const select = file("/mica/inputs/select.md");
    expect(select).toContain("### Keyboard\n\n| Keys | What they do |");
    expect(select).toContain("| `Esc` |");
  });

  it("links a group to its entries' twins", () => {
    expect(file("/mica/inputs.md")).toContain(
      "- [Button](https://nikhil-paleti.github.io/mica/inputs/button.md)",
    );
  });

  it("lists every entry's twin in llms.txt, after how to start", () => {
    const text = llms("/mica/");
    expect(text).toMatch(/^# mica\n\n> .+\n/);
    expect(text).toContain("npm install github:Nikhil-Paleti/mica#v");
    expect(text).toContain(
      "https://nikhil-paleti.github.io/mica/llms-full.txt",
    );
    for (const { path } of files.filter((f) => f.path.split("/").length > 3))
      expect(text).toContain(`(https://nikhil-paleti.github.io${path})`);
    for (const p of guides)
      expect(text).toContain(
        `(https://nikhil-paleti.github.io/mica/${p.id}.md)`,
      );
  });

  it("puts every entry page in llms-full.txt, a level down", () => {
    const text = llmsFull(docs, "/mica/");
    for (const g of groups) {
      expect(text).toContain(`\n# ${g.name}\n`);
      for (const e of g.entries) expect(text).toContain(`\n## ${e.name}\n`);
    }
    expect(text).toContain('import { Button } from "mica/inputs";');
  });

  it("puts an entry's example before its usage, in the twin and llms-full.txt", () => {
    const example =
      '<script lang="ts">\n  import { Button } from "mica";\n</script>\n';
    const twin = markdownFiles(docs, "/mica/", { button: example }).find(
      (f) => f.path === "/mica/inputs/button.md",
    )!.text;
    expect(twin).toContain(`## Example\n\n\`\`\`svelte\n${example}\`\`\``);
    expect(twin.indexOf("## Example")).toBeLessThan(twin.indexOf("## Button"));
    const text = llmsFull(docs, "/mica/", {}, { button: example });
    expect(text).toContain("\n### Example\n");
  });

  it("puts the guides in llms-full.txt before the components", () => {
    const text = llmsFull(docs, "/mica/", {
      guidelines: "# mica guidelines\n",
    });
    expect(text.indexOf("# mica guidelines")).toBeLessThan(
      text.indexOf("\n# Inputs\n"),
    );
  });
});
