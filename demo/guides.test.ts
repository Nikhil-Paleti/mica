import { describe, expect, it } from "vitest";
import { relink, slug } from "./guides";

const repo = "https://github.com/Nikhil-Paleti/mica";
const page = (id: string) => `/mica/${id}/`;

describe("guides on the docs site", () => {
  it("points links to another guide at its page", () => {
    expect(relink("[patterns](patterns.md)", page)).toBe(
      "[patterns](/mica/interaction-patterns/)",
    );
    expect(relink("[forms](patterns.md#forms)", page)).toBe(
      "[forms](/mica/interaction-patterns/#forms)",
    );
  });

  it("points links to other files at GitHub", () => {
    expect(relink("[versions](versioning.md)", page)).toBe(
      `[versions](${repo}/blob/main/docs/versioning.md)`,
    );
    expect(relink("[changes](../CHANGELOG.md#016)", page)).toBe(
      `[changes](${repo}/blob/main/CHANGELOG.md#016)`,
    );
  });

  it("leaves web addresses and anchors alone", () => {
    const text = "[a](https://example.com/x.md) [b](#forms) [c](mailto:x)";
    expect(relink(text, page)).toBe(text);
  });

  it("gives headings the anchors GitHub gives them", () => {
    expect(slug("Confirmations and destructive actions")).toBe(
      "confirmations-and-destructive-actions",
    );
    expect(slug("Type & `color`")).toBe("type--color");
  });
});
