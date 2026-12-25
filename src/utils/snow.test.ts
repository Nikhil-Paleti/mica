import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { snow } from "./snow";

const answer = (body: string) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(body)),
  );
const flakes = () => document.querySelectorAll(".mica-snow i").length;

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 24) });
  // jsdom lays nothing out: the page is empty wherever a character stands.
  document.elementFromPoint = () => document.body;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("snow", () => {
  it("falls while the switch is on, hidden from screen readers", async () => {
    answer('{ "on": true }');
    await snow();
    expect(flakes()).toBeGreaterThan(0);
    expect(document.querySelector(".mica-snow")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it.each([
    ["is off", '{ "on": false }'],
    ["is empty", "null"],
    ["is missing", "404: Not Found"],
  ])("does not fall when the switch %s", async (_, body) => {
    answer(body);
    await snow();
    expect(flakes()).toBe(0);
  });

  it("piles up where flakes land", async () => {
    answer('{ "on": true }');
    await snow();
    const pile = document.querySelector<HTMLElement>(".mica-snow div")!;
    const before = pile.style.clipPath;
    const land = (animationName: string) =>
      document.querySelector(".mica-snow i")!.dispatchEvent(
        Object.assign(new Event("animationiteration", { bubbles: true }), {
          animationName,
        }),
      );
    land("mica-snow-sway");
    expect(pile.style.clipPath).toBe(before);
    land("mica-snow-fall");
    expect(pile.style.clipPath).not.toBe(before);
  });

  it("is brushed aside by a mouse, but not by a finger", async () => {
    answer('{ "on": true }');
    await snow();
    const pile = document.querySelector<HTMLElement>(".mica-snow div")!;
    // Of the 64 spots across. The polygon starts with a corner at 100% too.
    const bare = () => pile.style.clipPath.match(/ 100%,/g)!.length - 1;
    // test-setup.ts makes the pile 100px wide and 20px high.
    const move = (pointerType: string, clientX: number, clientY: number) =>
      document.dispatchEvent(
        new PointerEvent("pointermove", { pointerType, clientX, clientY }),
      );
    move("touch", 0, 19);
    move("mouse", 0, 0);
    expect(bare()).toBe(0);
    move("mouse", 0, 19);
    expect(bare()).toBe(1);
    // A quick mouse clears all it passed since its last move.
    move("mouse", 100, 19);
    expect(bare()).toBe(64);
  });

  it("stays as it is for visitors who ask for less motion", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    answer('{ "on": true }');
    await snow();
    const pile = document.querySelector<HTMLElement>(".mica-snow div")!;
    const before = pile.style.clipPath;
    document.dispatchEvent(
      new PointerEvent("pointermove", { pointerType: "mouse", clientY: 19 }),
    );
    expect(pile.style.clipPath).toBe(before);
  });

  it("has four characters, who duck behind what scrolls to them", async () => {
    answer('{ "on": true }');
    await snow();
    const down = () => {
      document.dispatchEvent(new Event("scroll"));
      vi.advanceTimersByTime(100);
      return document.querySelectorAll(".mica-snow .down").length;
    };
    const text = document.createElement("p");
    text.textContent = "Some words";
    const wordsAt = (x: number) => {
      const line = new DOMRect(x, 0, 80, 20);
      Range.prototype.getClientRects = () => [line] as unknown as DOMRectList;
    };
    expect(document.querySelectorAll(".mica-snow b")).toHaveLength(4);
    expect(down()).toBe(0);
    // test-setup.ts gives every element a box 100px wide.
    document.elementFromPoint = () => text;
    wordsAt(60);
    expect(down()).toBe(4);
    wordsAt(160);
    expect(down()).toBe(0);
    document.elementFromPoint = () => document.createElement("img");
    expect(down()).toBe(4);
  });

  // Each year from the Monday of Thanksgiving's week through January 10.
  // November 1 is a Monday in 2027, a Wednesday in 2028, a Thursday in 2029
  // and a Friday in 2030, so Thanksgiving is on the 25th, 23rd, 22nd and 28th.
  it.each([
    [false, new Date(2027, 10, 21, 23, 59)],
    [true, new Date(2027, 10, 22)],
    [false, new Date(2028, 10, 19)],
    [true, new Date(2028, 10, 20)],
    [false, new Date(2029, 10, 18)],
    [true, new Date(2029, 10, 19)],
    [false, new Date(2030, 10, 24)],
    [true, new Date(2030, 10, 25)],
    [true, new Date(2030, 10, 30)],
    [true, new Date(2027, 11, 31, 23, 59)],
    [true, new Date(2028, 0, 1)],
    [true, new Date(2028, 0, 10, 23, 59)],
    [false, new Date(2028, 0, 11)],
    [false, new Date(2028, 6, 1)],
    [false, new Date(2027, 9, 31)],
  ])("falls (%s) on %s", async (falls, day) => {
    vi.setSystemTime(day);
    answer('{ "on": true }');
    await snow();
    expect(flakes() > 0).toBe(falls);
  });

  it("does not fall when the switch can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await snow();
    expect(flakes()).toBe(0);
  });

  // `lastDay` is only for sites still on 0.23.15.
  it("has a switch in the repo that it can read", () => {
    const file = readFileSync("snow.json", "utf8");
    expect(JSON.parse(file)).toEqual({
      on: expect.any(Boolean),
      lastDay: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
    });
  });
});
