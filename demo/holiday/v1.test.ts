import { afterEach, expect, it, vi } from "vitest";

const CONFETTI_URL = "https://nikhil-paleti.github.io/confetti/v1.js";

afterEach(() => {
  vi.resetModules();
  document.head
    .querySelectorAll('script[src*="confetti"]')
    .forEach((script) => script.remove());
});

it("loads confetti once from its hosted address", async () => {
  await import("./v1");
  const scripts = document.head.querySelectorAll(
    `script[src="${CONFETTI_URL}"]`,
  );
  expect(scripts).toHaveLength(1);
  expect(scripts[0]?.getAttribute("type")).toBe("module");
  expect((scripts[0] as HTMLScriptElement).async).toBe(true);

  vi.resetModules();
  await import("./v1");
  expect(
    document.head.querySelectorAll(`script[src="${CONFETTI_URL}"]`),
  ).toHaveLength(1);
});
