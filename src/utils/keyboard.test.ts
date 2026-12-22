import { afterEach, describe, expect, it, vi } from "vitest";
import { aboveKeyboard } from "./keyboard";

/** A phone's visual viewport, which jsdom doesn't have. */
function phone() {
  const view = Object.assign(new EventTarget(), {
    height: window.innerHeight,
    offsetTop: 0,
    scale: 1,
  });
  vi.stubGlobal("visualViewport", view);
  return (change: Partial<typeof view>) => {
    Object.assign(view, change);
    view.dispatchEvent(new Event("resize"));
  };
}
const taken = (layer: HTMLElement) => [
  layer.style.getPropertyValue("--screen-top"),
  layer.style.getPropertyValue("--screen-bottom"),
];

afterEach(() => vi.unstubAllGlobals());

describe("aboveKeyboard", () => {
  it("follows the keyboard up and down", () => {
    const set = phone();
    const layer = document.createElement("div");
    const stop = aboveKeyboard(layer);
    expect(taken(layer)).toEqual(["0px", "0px"]);
    set({ height: window.innerHeight - 300 });
    expect(taken(layer)).toEqual(["0px", "300px"]);
    // iOS also slides the view down to a field under the keyboard.
    set({ offsetTop: 40 });
    expect(taken(layer)).toEqual(["40px", "260px"]);
    set({ height: window.innerHeight, offsetTop: 0 });
    expect(taken(layer)).toEqual(["0px", "0px"]);
    stop?.();
    set({ height: window.innerHeight - 300 });
    expect(taken(layer)).toEqual(["0px", "0px"]);
  });

  it("isn't fooled by pinch zoom", () => {
    const set = phone();
    const layer = document.createElement("div");
    aboveKeyboard(layer);
    set({ height: window.innerHeight / 2, scale: 2, offsetTop: 100 });
    expect(taken(layer)).toEqual(["0px", "0px"]);
  });

  it("keeps the field being typed in on screen", () => {
    const set = phone();
    const layer = document.createElement("div");
    const field = document.createElement("input");
    layer.append(field);
    document.body.append(layer);
    const scroll = vi.spyOn(field, "scrollIntoView");
    aboveKeyboard(layer);
    field.focus();
    set({ height: window.innerHeight - 300 });
    expect(scroll).toHaveBeenCalledWith({ block: "nearest" });
    layer.remove();
  });
});
