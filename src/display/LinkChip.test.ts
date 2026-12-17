import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import LinkChip from "./LinkChip.svelte";

describe("LinkChip", () => {
  it("names the link, shows its domain and opens it in a new tab safely", () => {
    render(LinkChip, {
      props: {
        href: "https://www.example.com/docs/start",
        label: "Getting started",
      },
    });
    const link = screen.getByRole("link", {
      name: "Getting started example.com (opens in a new tab)",
    });
    expect(link).toHaveAttribute("href", "https://www.example.com/docs/start");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows the domain once when there is no label, and takes a site name", () => {
    const { container, rerender } = render(LinkChip, {
      props: { href: "https://example.org/a" },
    });
    expect(container.querySelector(".mica-link-chip-label")).toHaveTextContent(
      "example.org",
    );
    expect(container.querySelector(".mica-link-chip-site")).toBeNull();
    rerender({
      href: "https://example.org/a",
      label: "Notes",
      site: "Example",
    });
    expect(container.querySelector(".mica-link-chip-site")).toHaveTextContent(
      "Example",
    );
    rerender({ href: "https://example.org/a", label: "Notes", site: "" });
    expect(container.querySelector(".mica-link-chip-site")).toBeNull();
  });

  it("stays in the tab when asked, and lets the app set rel", () => {
    const { rerender } = render(LinkChip, {
      props: { href: "/settings", label: "Settings", newTab: false },
    });
    const link = screen.getByRole("link", { name: "Settings" });
    expect(link).toHaveAttribute("href", "/settings");
    expect(link).not.toHaveAttribute("target");
    expect(link).not.toHaveAttribute("rel");
    rerender({ href: "https://example.com", label: "Ad", rel: "sponsored" });
    expect(screen.getByRole("link", { name: /Ad/ })).toHaveAttribute(
      "rel",
      "sponsored",
    );
  });

  it("renders a link with an unsafe scheme inert", () => {
    const { container } = render(LinkChip, {
      // eslint-disable-next-line no-script-url
      props: { href: "javascript:alert(1)", label: "Bad" },
    });
    expect(screen.queryByRole("link")).toBeNull();
    const a = container.querySelector(".mica-link-chip-link")!;
    expect(a).not.toHaveAttribute("href");
    expect(a).toHaveTextContent("Bad");
    expect(a.textContent).not.toContain("new tab");
  });

  it("shows the site's icon, and the fallback icon when it fails", async () => {
    const { container } = render(LinkChip, {
      props: { href: "https://example.com", iconSrc: "/icon.png" },
    });
    const img = container.querySelector("img.mica-link-chip-icon")!;
    expect(img).toHaveAttribute("src", "/icon.png");
    expect(img).toHaveAttribute("alt", "");
    await fireEvent.error(img);
    expect(container.querySelector("img")).toBeNull();
    expect(
      container.querySelector("span.mica-link-chip-icon svg"),
    ).not.toBeNull();
  });

  it("has a remove button named after the link", async () => {
    const onremove = vi.fn();
    render(LinkChip, {
      props: { href: "https://example.com", label: "Spec", onremove },
    });
    await fireEvent.click(screen.getByRole("button", { name: "Remove Spec" }));
    expect(onremove).toHaveBeenCalledOnce();
  });

  it("says its words in another language", () => {
    render(LinkChip, {
      props: {
        href: "https://example.com",
        label: "Spec",
        site: "",
        onremove: () => {},
        labels: {
          newTab: "öffnet in neuem Tab",
          remove: (name: string) => `${name} entfernen`,
        },
      },
    });
    expect(
      screen.getByRole("link", { name: "Spec (öffnet in neuem Tab)" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Spec entfernen" }),
    ).toBeInTheDocument();
  });

  it("puts the size on the root", () => {
    const { container } = render(LinkChip, {
      props: { href: "https://example.com", size: "sm" },
    });
    expect(container.querySelector(".mica-link-chip")).toHaveClass("sm");
  });
});
