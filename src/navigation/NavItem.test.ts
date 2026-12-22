import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import NavDropHarness from "./fixtures/NavDropHarness.svelte";
import NavItem from "./NavItem.svelte";
import NavFoldHarness from "./fixtures/NavFoldHarness.svelte";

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
  it("tells its icon whether it is the current page, to draw it filled", () => {
    const icon = createRawSnippet((active: () => boolean) => ({
      render: () => `<svg data-active="${active()}"></svg>`,
    }));
    const { container, unmount } = render(NavItem, {
      props: { label: "Inbox", href: "#", icon, active: true },
    });
    expect(container.querySelector("svg")).toHaveAttribute(
      "data-active",
      "true",
    );
    unmount();
    const r = render(NavItem, { props: { label: "Inbox", href: "#", icon } });
    expect(r.container.querySelector("svg")).toHaveAttribute(
      "data-active",
      "false",
    );
  });
});

describe("NavItem with nested items", () => {
  it("keeps a plain item's markup when it has no children", () => {
    const { container } = render(NavItem, {
      props: { label: "Inbox", href: "#" },
    });
    expect(container.querySelector(".mica-nav-item-fold")).toBeNull();
    expect(container.querySelector(".mica-nav-item-children")).toBeNull();
  });

  it("folds its children with an arrow that reports aria-expanded", async () => {
    const ontoggle = vi.fn();
    render(NavFoldHarness, { props: { ontoggle } });
    const fold = screen.getByRole("button", { name: "Items in Projects" });
    const list = document.getElementById(fold.getAttribute("aria-controls")!)!;
    expect(fold).toHaveAttribute("aria-expanded", "false");
    expect(list).toHaveAttribute("hidden");
    expect(screen.queryByRole("link", { name: "Website" })).toBeNull();

    await userEvent.setup().click(fold);
    expect(fold).toHaveAttribute("aria-expanded", "true");
    expect(list).not.toHaveAttribute("hidden");
    expect(screen.getByRole("link", { name: "Website" })).toBeVisible();
    expect(ontoggle).toHaveBeenLastCalledWith(true);
  });

  it("opens from the keyboard, and the label still goes to its page", async () => {
    const user = userEvent.setup();
    const ontoggle = vi.fn();
    render(NavFoldHarness, {
      props: { ontoggle, toggleLabel: "Show projects" },
    });
    const link = screen.getByRole("link", { name: "Projects" });
    await user.click(link);
    expect(ontoggle).not.toHaveBeenCalled();
    const fold = screen.getByRole("button", { name: "Show projects" });
    fold.focus();
    await user.keyboard("{Enter}");
    expect(fold).toHaveAttribute("aria-expanded", "true");
    await user.keyboard(" ");
    expect(fold).toHaveAttribute("aria-expanded", "false");
    expect(ontoggle).toHaveBeenLastCalledWith(false);
  });

  it("follows an open state the app keeps", () => {
    render(NavFoldHarness, { props: { open: true } });
    expect(
      screen.getByRole("button", { name: "Items in Projects" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Launch" })).toBeVisible();
  });

  it("draws itself quieter when muted, and works the same", async () => {
    const onclick = vi.fn();
    render(NavItem, { props: { label: "Garden", muted: true, onclick } });
    const button = screen.getByRole("button", { name: "Garden" });
    expect(button).toHaveClass("muted");
    await userEvent.setup().click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });
});

it("shows a handle only with focus, in its icon's place", () => {
  const here = dirname(fileURLToPath(import.meta.url));
  const css = readFileSync(join(here, "NavItem.svelte"), "utf8");
  expect(css).toMatch(
    /\.mica-nav-item-handle:not\(:focus-within\) \{\s*opacity: 0;\s*pointer-events: none;/,
  );
  expect(css).toMatch(
    /\.mica-nav-item-handle:focus-within[^{]*\.mica-nav-item-icon \{\s*visibility: hidden;/,
  );
});

// Dropping with a pointer needs real layout, so it is checked in a browser.
describe("NavItem in a ListDrag", () => {
  const handle = (item: string) =>
    screen.getByRole("button", { name: `Move ${item}` });
  const place = (name: string) => screen.getByRole("button", { name });
  const frame = () => new Promise((done) => requestAnimationFrame(done));

  it("moves onto another item from the keyboard, and lights it up", async () => {
    const onmove = vi.fn();
    render(NavDropHarness, { props: { onmove } });
    const user = userEvent.setup();
    handle("a1").focus();
    await user.keyboard(" {ArrowDown}");
    expect(place("Bravo")).toHaveClass("drop");
    expect(screen.getByText("Over Bravo")).toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    expect(place("Bravo")).not.toHaveClass("drop");
    expect(place("Charlie")).toHaveClass("drop");
    // The last one: it stays there, and nothing has moved yet.
    await user.keyboard("{ArrowDown}");
    expect(place("Charlie")).toHaveClass("drop");
    expect(onmove).not.toHaveBeenCalled();
    await user.keyboard(" ");
    expect(onmove).toHaveBeenCalledExactlyOnceWith({
      id: "a1",
      from: "a",
      to: "c",
    });
    expect(screen.getByText("Moved to Charlie")).toBeInTheDocument();
    await frame();
    expect(handle("a1")).toHaveFocus();
  });

  it("skips its own parent, and focuses a folded place it went into", async () => {
    render(NavDropHarness);
    const user = userEvent.setup();
    handle("c1").focus();
    await user.keyboard(" {ArrowUp}");
    expect(place("Bravo")).toHaveClass("drop");
    await user.keyboard("{Enter}");
    await frame();
    expect(place("Bravo")).toHaveFocus();
    expect(place("Bravo")).not.toHaveClass("drop");
  });

  it("goes nowhere with Escape, or with nothing chosen", async () => {
    const onmove = vi.fn();
    render(NavDropHarness, { props: { onmove } });
    const user = userEvent.setup();
    handle("a2").focus();
    await user.keyboard(" {ArrowUp}{ArrowDown}{Escape}");
    expect(place("Bravo")).not.toHaveClass("drop");
    expect(screen.getByText("Put back in Alpha, position 2")).toBeVisible();
    await user.keyboard("  ");
    expect(screen.getByText("Dropped in Alpha, position 2")).toBeVisible();
    expect(onmove).not.toHaveBeenCalled();
    expect(handle("a2")).toHaveFocus();
  });
});
