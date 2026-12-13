import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import NavSection from "./NavSection.svelte";

const items = createRawSnippet(() => ({
  render: () => '<li><a href="#home">Home</a></li>',
}));

describe("NavSection", () => {
  it("is a nav landmark of its own outside a Sidebar", () => {
    render(NavSection, { props: { title: "Pages", children: items } });
    expect(screen.getByRole("navigation", { name: "Pages" })).toBeTruthy();
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("shows its title as a caption and keeps the items in a list", () => {
    render(NavSection, { props: { title: "Projects", children: items } });
    const nav = screen.getByRole("navigation", { name: "Projects" });
    expect(nav).toHaveTextContent("Projects");
    expect(screen.getByRole("list")).toContainElement(
      screen.getByRole("link", { name: "Home" }),
    );
  });

  it("takes a label when it has no caption, and an action beside the caption", () => {
    const action = createRawSnippet(() => ({
      render: () => "<button>Add project</button>",
    }));
    const { unmount } = render(NavSection, {
      props: { label: "Shortcuts", children: items },
    });
    expect(screen.getByRole("navigation", { name: "Shortcuts" })).toBeTruthy();
    unmount();
    render(NavSection, {
      props: { title: "Projects", action, children: items },
    });
    expect(screen.getByRole("button", { name: "Add project" })).toBeTruthy();
  });
});
