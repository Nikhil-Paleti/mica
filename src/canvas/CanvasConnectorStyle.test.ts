import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ConnectorHarness from "./fixtures/ConnectorHarness.svelte";

const link = (id: string) => screen.getByTestId(id);
const selection = () =>
  document.querySelector("output")!.getAttribute("data-selected");

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private seen: () => void) {}
      observe() {
        this.seen();
      }
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(800);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 0, width: 800, height: 600 }),
  );
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const here = dirname(fileURLToPath(import.meta.url));

describe("CanvasConnector styles", () => {
  it("draws heavy lines with larger arrows", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          { key: "plain", from: "a", to: "b" },
          { key: "heavy", from: "a", to: "b", weight: "heavy" },
        ],
      },
    });
    expect(link("plain")).toHaveAttribute("data-weight", "regular");
    expect(link("heavy")).toHaveAttribute("data-weight", "heavy");
    const arrow = (key: string) =>
      link(key)
        .querySelector(".mica-canvas-connector-arrow")!
        .getAttribute("d");
    expect(arrow("heavy")).not.toBe(arrow("plain"));
  });

  it("takes a hue, a state or any CSS color, label included", () => {
    render(ConnectorHarness, {
      props: {
        links: [
          {
            key: "info",
            from: "a",
            to: "b",
            color: "info",
            label: "suggested",
          },
          { key: "css", from: "a", to: "c", color: "#123456" },
          { key: "plain", from: "b", to: "c" },
        ],
      },
    });
    expect(link("info")).toHaveClass("colored");
    expect(link("info").style.getPropertyValue("--line")).toBe(
      "var(--mica-info-solid)",
    );
    expect(link("info").style.getPropertyValue("--line-text")).toBe(
      "var(--mica-info-text)",
    );
    expect(link("css").style.getPropertyValue("--line")).toBe("#123456");
    expect(link("plain")).not.toHaveClass("colored");
  });

  it("is only drawn when not interactive, even with an id", async () => {
    render(ConnectorHarness, {
      props: {
        links: [{ id: "ab", from: "a", to: "b", interactive: false }],
      },
    });
    const root = link("ab");
    expect(root).toHaveAttribute("data-id", "ab");
    expect(root).toHaveAttribute("aria-hidden", "true");
    expect(root).not.toHaveAttribute("role");
    expect(root).not.toHaveAttribute("tabindex");
    expect(root.querySelector(".mica-canvas-connector-hit")).toBeNull();
    await fireEvent.click(root);
    expect(selection()).toBe("");
    expect(screen.queryByRole("button", { name: /to Item/ })).toBeNull();
  });

  it("draws its line under the items and its label over them", () => {
    const source = readFileSync(join(here, "./CanvasConnector.svelte"), "utf8");
    const rule = (name: string) =>
      source.match(new RegExp(`\\n    \\.${name} \\{([^}]*)\\}`))![1]!;
    // A z-index on the root would put the two in one layer, under the items.
    expect(rule("mica-canvas-connector")).not.toContain("z-index");
    expect(rule("mica-canvas-connector-line")).toContain("z-index: -1;");
    expect(rule("mica-canvas-connector-label")).toContain("z-index: 1;");
  });
});
