import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

it("brings the snow and its styles with one import", async () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 24) });
  document.elementFromPoint = () => null;
  await import("./v1");
  expect(document.adoptedStyleSheets).toHaveLength(1);
  expect(document.querySelectorAll(".mica-snow b")).toHaveLength(4);
});
