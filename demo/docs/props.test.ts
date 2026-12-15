import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { readAll, readProps } from "./props";
import { restNote, usage } from "./usage";

const src = join(dirname(fileURLToPath(import.meta.url)), "../../src");
const read = (file: string) => readFileSync(join(src, file), "utf8");

describe("props for the docs site", () => {
  it("reads types, docs, defaults and passed-on attributes", () => {
    const { props, rest } = readProps(read("inputs/Button.svelte"));
    const variant = props.find((prop) => prop.name === "variant");
    expect(variant).toMatchObject({
      type: "ButtonVariant",
      required: false,
      default: '"secondary"',
    });
    expect(variant?.doc).toMatch(/^secondary \(default\)/);
    expect(props.find((prop) => prop.name === "href")).toMatchObject({
      type: "string",
      required: false,
    });
    expect(rest).toEqual(["HTMLButtonAttributes", "HTMLAnchorAttributes"]);
  });

  it("marks required and bindable props", () => {
    const { props } = readProps(read("inputs/Select.svelte"));
    expect(props.find((prop) => prop.name === "label")?.required).toBe(true);
    expect(props.find((prop) => prop.name === "value")?.bindable).toBe(true);
  });

  it("finds props for every exported component", () => {
    const docs = readAll(src);
    expect(docs.length).toBeGreaterThan(60);
    for (const doc of docs) {
      expect(doc.props.length, doc.name).toBeGreaterThan(0);
      for (const prop of doc.props)
        expect(prop.type, `${doc.name}.${prop.name}`).not.toBe("");
    }
  });

  it("writes a usage snippet from the group", () => {
    const select = readAll(src).find((doc) => doc.name === "Select")!;
    expect(usage(select)).toBe(
      'import { Select } from "mica/inputs";\n\n<Select options={options} bind:value label="…" />',
    );
  });

  it("says where each component's other attributes go", () => {
    const dialog = readProps(read("overlays/Dialog.svelte"));
    expect(dialog.rest).toEqual(["HTMLAttributes<HTMLDivElement>"]);
    const docs = readAll(src);
    const note = (name: string) => restNote(docs.find((d) => d.name === name)!);
    expect(note("Dialog")).toBe(
      "Other attributes, such as id, aria-*, data-* and event handlers, go to its <div>.",
    );
    expect(note("TextField")).toMatch(/its <input> or <textarea>\.$/);
    expect(note("Icon")).toMatch(/its <svg>\.$/);
    expect(note("Card")).toMatch(/its outer element\.$/);
    for (const doc of docs) expect(restNote(doc), doc.name).toBeDefined();
  });
});
