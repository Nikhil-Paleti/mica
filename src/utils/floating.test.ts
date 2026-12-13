import { describe, expect, it } from "vitest";
import { containKeys, portal, themeHere } from "./floating";

describe("themeHere", () => {
  it("reads the nearest data-theme of focus or of an element, not the root's", () => {
    document.documentElement.setAttribute("data-theme", "light");
    const section = document.createElement("section");
    section.setAttribute("data-theme", "dark");
    const button = document.createElement("button");
    section.append(button);
    document.body.append(section);
    expect(themeHere()).toBeUndefined();
    button.focus();
    expect(themeHere()).toBe("dark");
    expect(themeHere(document.body)).toBeUndefined();
    section.remove();
    document.documentElement.removeAttribute("data-theme");
  });
});

describe("portal", () => {
  it("moves the element to the end of body until cleanup", () => {
    const host = document.createElement("div");
    const layer = document.createElement("div");
    host.append(layer);
    document.body.append(host);
    const cleanup = portal(layer);
    expect(layer.parentElement).toBe(document.body);
    cleanup();
    expect(layer.isConnected).toBe(false);
    host.remove();
  });
});

describe("containKeys", () => {
  it("keeps plain keys inside and lets chords through", () => {
    const layer = document.createElement("div");
    document.body.append(layer);
    const seen: string[] = [];
    const outside = (event: KeyboardEvent) => seen.push(`doc ${event.key}`);
    document.addEventListener("keydown", outside);
    const cleanup = containKeys((event) => seen.push(`layer ${event.key}`))(
      layer,
    );
    layer.dispatchEvent(
      new KeyboardEvent("keydown", { key: "j", bubbles: true }),
    );
    layer.dispatchEvent(
      new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }),
    );
    expect(seen).toEqual(["layer j", "layer k", "doc k"]);
    cleanup();
    document.removeEventListener("keydown", outside);
    layer.remove();
  });
});
