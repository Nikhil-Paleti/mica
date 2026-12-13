import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SidebarHarness from "./fixtures/SidebarHarness.svelte";

describe("Sidebar", () => {
  it("is a landmark with named nav sections", () => {
    render(SidebarHarness);
    expect(screen.getByRole("complementary", { name: "Sidebar" }));
    expect(screen.getByRole("navigation", { name: "Views" }));
    expect(screen.getByRole("navigation", { name: "Projects" }));
  });

  it("marks the active item and shows counts above zero", () => {
    render(SidebarHarness);
    const all = screen.getByRole("button", { name: /All tasks/ });
    expect(all).toHaveAttribute("aria-current", "page");
    expect(all).toHaveTextContent("12");
    expect(
      screen.getByRole("button", { name: "In progress" }),
    ).not.toHaveTextContent("0");
    expect(screen.getByRole("link", { name: /slate v1/ })).toHaveAttribute(
      "href",
      "#slate",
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
});
