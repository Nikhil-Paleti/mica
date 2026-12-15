import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import NavItem from "./NavItem.svelte";

describe("NavItem", () => {
  it("is a link with href, marked as the page when active", () => {
    render(NavItem, {
      props: { label: "Inbox", href: "#inbox", active: true },
    });
    const link = screen.getByRole("link", { name: "Inbox" });
    expect(link).toHaveAttribute("href", "#inbox");
    expect(link).toHaveAttribute("aria-current", "page");
    expect(link).toHaveClass("active");
    expect(link.closest("li")).toHaveClass("mica-nav-item");
  });

  it("is a button without href, and calls onclick", async () => {
    const onclick = vi.fn();
    render(NavItem, { props: { label: "Search", onclick } });
    const button = screen.getByRole("button", { name: "Search" });
    expect(button).not.toHaveAttribute("aria-current");
    await userEvent.setup().click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("shows a count above zero and a key hint", () => {
    const { container, unmount } = render(NavItem, {
      props: { label: "Inbox", href: "#", count: 0 },
    });
    expect(container.querySelector(".mica-nav-item-count")).toBeNull();
    unmount();
    const r = render(NavItem, {
      props: { label: "Inbox", href: "#", count: 4, hint: ["G", "I"] },
    });
    expect(r.container.querySelector(".mica-nav-item-count")).toHaveTextContent(
      "4",
    );
    expect(r.container.querySelector("kbd")).not.toBeNull();
  });

  it("hides its icon from screen readers and draws the end snippet", () => {
    const icon = createRawSnippet(() => ({
      render: () => "<svg data-own-icon></svg>",
    }));
    const end = createRawSnippet(() => ({
      render: () => "<span data-end>new</span>",
    }));
    const { container } = render(NavItem, {
      props: { label: "Projects", href: "#", icon, end },
    });
    const holder = container.querySelector("[data-own-icon]")!.parentElement!;
    expect(holder).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelector("[data-end]")).not.toBeNull();
    expect(screen.getByRole("link")).toHaveAccessibleName(/^Projects/);
  });
});
