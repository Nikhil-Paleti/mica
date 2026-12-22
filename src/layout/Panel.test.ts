import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PanelHarness from "./fixtures/PanelHarness.svelte";

const here = dirname(fileURLToPath(import.meta.url));

describe("Panel", () => {
  it("renders a named region with title, actions, body and footer", () => {
    render(PanelHarness);
    const region = screen.getByRole("region", {
      name: "ENG-41 Opaque issue panel",
    });
    expect(
      screen.getByRole("heading", { name: "ENG-41 Opaque issue panel" }),
    ).toBeInTheDocument();
    expect(region).toContainElement(
      screen.getByRole("button", { name: "Copy link" }),
    );
    expect(region).toHaveTextContent("Body text");
    expect(screen.getByRole("button", { name: "Done" })).toBeInTheDocument();
  });

  it("tints itself with a color's soft wash", () => {
    const { unmount } = render(PanelHarness);
    expect(screen.getByRole("region")).not.toHaveClass("tinted");
    unmount();
    render(PanelHarness, { props: { color: "warn" } });
    const region = screen.getByRole("region");
    expect(region).toHaveClass("tinted");
    expect(region.style.getPropertyValue("--tint")).toBe(
      "var(--mica-warn-soft)",
    );
  });

  it("shows a close button only when onclose is given", async () => {
    const { unmount } = render(PanelHarness);
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    unmount();

    const onclose = vi.fn();
    render(PanelHarness, { props: { onclose } });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Close" }));
    expect(onclose).toHaveBeenCalledOnce();
  });

  it("marks flush panels", () => {
    render(PanelHarness, { props: { flush: true } });
    expect(screen.getByRole("region")).toHaveClass("flush");
  });
});

describe("Panel body", () => {
  it("holds text hidden for screen readers, so it can't scroll the page", () => {
    // Hidden text is positioned; without this it sits outside the scroller.
    for (const [file, rule] of [
      ["./Panel.svelte", /\.mica-panel-body \{([^}]*)\}/],
      ["../navigation/Sidebar.svelte", /\.mica-sidebar-body \{([^}]*)\}/],
    ] as const) {
      const source = readFileSync(join(here, file), "utf8");
      expect(source.match(rule)![1], file).toContain("position: relative;");
    }
  });
});

describe("Panel heading level", () => {
  it("is an h2 by default and takes headingLevel", async () => {
    const { default: Panel } = await import("./Panel.svelte");
    const { createRawSnippet } = await import("svelte");
    const children = createRawSnippet(() => ({ render: () => "<p>Body</p>" }));
    const { unmount } = render(Panel, { props: { title: "Notes", children } });
    expect(screen.getByRole("heading", { name: "Notes", level: 2 }));
    unmount();
    render(Panel, { props: { title: "Notes", headingLevel: 3, children } });
    expect(screen.getByRole("heading", { name: "Notes", level: 3 }));
    expect(screen.getByRole("region", { name: "Notes" }));
  });
});
