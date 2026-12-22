import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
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

  it("makes its caption a link, which still names the group", () => {
    render(NavSection, {
      props: { title: "Projects", href: "#all", active: true, children: items },
    });
    const link = screen.getByRole("link", { name: "Projects" });
    expect(link).toHaveAttribute("href", "#all");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("navigation", { name: "Projects" })).toBeTruthy();
  });

  it("makes its caption a button with onclick, for the caption alone", async () => {
    const onclick = vi.fn();
    render(NavSection, {
      props: { title: "Projects", onclick, children: items },
    });
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "Home" }));
    expect(onclick).not.toHaveBeenCalled();
    screen.getByRole("button", { name: "Projects" }).focus();
    await user.keyboard("{Enter}");
    expect(onclick).toHaveBeenCalledOnce();
  });
});
