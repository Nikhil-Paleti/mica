import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import TextField from "../inputs/TextField.svelte";

const src = join(dirname(fileURLToPath(import.meta.url)), "..");
const components = readdirSync(src, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".svelte") && !file.includes("fixtures"))
  .map((file) => [file, readFileSync(join(src, file), "utf8")] as const);

describe("visually hidden text", () => {
  it("has one definition, which base.css imports", () => {
    const base = readFileSync(join(src, "base.css"), "utf8");
    expect(base).toContain('@import "./utils/visually-hidden.css";');
    const css = readFileSync(join(src, "utils/visually-hidden.css"), "utf8");
    expect(css).toContain(".mica-visually-hidden {");
  });

  it("is not copied into components", () => {
    for (const [file, source] of components) {
      expect(source, file).not.toMatch(/clip-path:\s*inset\(50%\)/);
      expect(source, file).not.toMatch(/clip:\s*rect\(0/);
    }
  });

  it("is imported by every component that uses it", () => {
    const users = components.filter(([, source]) =>
      source.includes("mica-visually-hidden"),
    );
    expect(users.length).toBeGreaterThan(10);
    for (const [file, source] of users) {
      expect(source, file).toContain('import "../utils/visually-hidden.css";');
    }
  });

  it("hides a field's label and keeps it as the field's name", () => {
    render(TextField, { label: "Title", hideLabel: true });
    const field = screen.getByRole("textbox", { name: "Title" });
    const label = document.querySelector(`label[for="${field.id}"]`);
    expect(label).toHaveClass("mica-visually-hidden");
  });
});
