import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SidebarHarness from "./fixtures/SidebarHarness.svelte";

describe("Sidebar", () => {
  it("is a landmark holding one nav, with its sections as named groups", () => {
    render(SidebarHarness);
    const aside = screen.getByRole("complementary", { name: "Sidebar" });
    const nav = screen.getByRole("navigation", { name: "Sidebar" });
    expect(aside).toContainElement(nav);
    expect(screen.getAllByRole("navigation")).toHaveLength(1);
    expect(nav).toContainElement(screen.getByRole("group", { name: "Views" }));
    expect(nav).toContainElement(
      screen.getByRole("group", { name: "Projects" }),
    );
  });

  it("marks the active item and shows counts above zero", () => {
    render(SidebarHarness);
    const all = screen.getByRole("button", { name: /All tasks/ });
    expect(all).toHaveAttribute("aria-current", "page");
    expect(all).toHaveTextContent("12");
    expect(
      screen.getByRole("button", { name: "In progress" }),
    ).not.toHaveTextContent("0");
    expect(screen.getByRole("link", { name: /Beta launch/ })).toHaveAttribute(
      "href",
      "#beta",
    );
  });

  it("calls onclick", async () => {
    const onpick = vi.fn();
    render(SidebarHarness, { props: { onpick } });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "In progress" }));
    expect(onpick).toHaveBeenCalledWith("prog");
  });

  it("as an overlay is inert until open and closes on Escape", async () => {
    render(SidebarHarness, { props: { overlay: true } });
    const user = userEvent.setup();
    const aside = screen.getByRole("complementary", { hidden: true });
    const inert = () =>
      (aside as HTMLElement & { inert?: boolean }).inert ??
      aside.hasAttribute("inert");
    expect(inert()).toBe(true);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(inert()).toBe(false);
    expect(aside).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.getByText("open false")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Menu" })).toHaveFocus();
  });

  it("as an open overlay keeps Tab inside and gives focus back on close", async () => {
    render(SidebarHarness, { props: { overlay: true } });
    const user = userEvent.setup();
    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    const first = screen.getByRole("button", { name: /All tasks/ });
    const last = screen.getByRole("link", { name: /Beta launch/ });
    await user.tab();
    expect(first).toHaveFocus();
    last.focus();
    await user.tab();
    expect(first).toHaveFocus();
    await user.tab({ shift: true });
    expect(last).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(menu).toHaveFocus();
  });

  it("has no menu button until it is given collapsed, nor as an overlay", () => {
    const { unmount } = render(SidebarHarness);
    expect(screen.queryByRole("button", { name: /sidebar$/ })).toBeNull();
    unmount();
    render(SidebarHarness, {
      props: { overlay: true, open: true, collapsed: true },
    });
    expect(screen.queryByRole("button", { name: /sidebar$/ })).toBeNull();
    expect(screen.getByRole("complementary")).not.toHaveClass("collapsed");
  });

  it("collapses to a rail and back, and tells the app and its header", async () => {
    render(SidebarHarness, { props: { collapsed: false } });
    const user = userEvent.setup();
    const aside = screen.getByRole("complementary");
    const menu = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(menu).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Acme")).toBeTruthy();
    await user.click(menu);
    expect(aside).toHaveClass("collapsed");
    expect(screen.getByRole("group", { name: "Projects" })).toHaveClass(
      "secondary",
    );
    expect(screen.getByText("collapsed true")).toBeTruthy();
    expect(menu).toHaveAccessibleName("Expand sidebar");
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveFocus();
    expect(screen.queryByText("Acme")).toBeNull();
    expect(screen.getByText("+")).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(aside).not.toHaveClass("collapsed");
    expect(screen.getByText("New")).toBeTruthy();
  });

  it("moves focus from an item that collapsing hides to the menu button", async () => {
    const { rerender } = render(SidebarHarness, {
      props: { collapsed: false },
    });
    screen.getByRole("link", { name: /Beta launch/ }).focus();
    await rerender({ collapsed: true });
    expect(
      screen.getByRole("button", { name: "Expand sidebar" }),
    ).toHaveFocus();
  });

  it("draws a line under the header, as above the footer", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "Sidebar.svelte"), "utf8");
    const line = "solid var(--mica-outline-variant)";
    const rule = (name: string) =>
      [
        ...source.matchAll(
          new RegExp(`\\.mica-sidebar-${name} \\{([^}]*)\\}`, "g"),
        ),
      ]
        .map((match) => match[1])
        .join("");
    expect(rule("header")).toContain(
      `border-bottom: var(--mica-line-width) ${line}`,
    );
    expect(rule("footer")).toContain(
      `border-top: var(--mica-line-width) ${line}`,
    );
  });

  it("fades the sections out above the footer, over its own padding", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "Sidebar.svelte"), "utf8");
    const body = source.match(/\.mica-sidebar-body \{([^}]*)\}/)![1]!;
    expect(body).toContain(
      "padding: var(--mica-space-3) var(--mica-space-3) var(--fade)",
    );
    expect(body).toContain("scroll-padding-bottom: var(--fade)");
    expect(body).toMatch(
      /mask-image: linear-gradient\(\s*to bottom,\s*black calc\(100% - var\(--fade\)\),\s*transparent\s*\)/,
    );
  });
});
