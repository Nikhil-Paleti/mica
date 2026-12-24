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
  vi.useFakeTimers({ now: new Date(2027, 0, 1, 23, 59) });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe("snow", () => {
  it("falls through the last day, hidden from screen readers", async () => {
    answer('{ "on": true, "lastDay": "2027-01-01" }');
    await snow();
    expect(flakes()).toBeGreaterThan(0);
    expect(document.querySelector(".mica-snow")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it.each([
    ["is off", '{ "on": false, "lastDay": "2027-01-01" }'],
    ["ended yesterday", '{ "on": true, "lastDay": "2026-12-31" }'],
    ["has no last day", '{ "on": true }'],
    ["is empty", "null"],
    ["is missing", "404: Not Found"],
  ])("does not fall when the switch %s", async (_, body) => {
    answer(body);
    await snow();
    expect(flakes()).toBe(0);
  });

  it("does not fall when the switch can't be reached", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await snow();
    expect(flakes()).toBe(0);
  });

  it("has a switch in the repo that it can read", () => {
    const file = readFileSync("snow.json", "utf8");
    expect(JSON.parse(file)).toEqual({
      on: expect.any(Boolean),
      lastDay: expect.stringMatching(/^\d{4}-\d\d-\d\d$/),
    });
  });
});
