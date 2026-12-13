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

  it("is a nav landmark of its own outside a Sidebar", async () => {
    const { default: NavSection } = await import("./NavSection.svelte");
    const { createRawSnippet } = await import("svelte");
    const children = createRawSnippet(() => ({
      render: () => "<li>Home</li>",
    }));
    render(NavSection, { props: { title: "Pages", children } });
    expect(screen.getByRole("navigation", { name: "Pages" }));
    expect(screen.queryByRole("group")).toBeNull();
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
});
