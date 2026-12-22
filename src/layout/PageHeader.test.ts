import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import PageHeader from "./PageHeader.svelte";
import Subhead from "./Subhead.svelte";

describe("PageHeader", () => {
  it("shows the title as an h1 with no breadcrumb", () => {
    render(PageHeader, { props: { title: "All tasks" } });
    expect(screen.getByRole("heading", { level: 1, name: "All tasks" }));
    expect(screen.queryByRole("navigation")).toBeNull();
  });

  it("puts a breadcrumb before the title, marked as the current page", async () => {
    const onclick = vi.fn();
    render(PageHeader, {
      props: {
        title: "Beta launch",
        breadcrumb: [{ label: "Projects", onclick }, { label: "Work" }],
        actions: createRawSnippet(() => ({
          render: () => `<button>New task</button>`,
        })),
      },
    });
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    const items = nav.querySelectorAll("li");
    expect(items).toHaveLength(3);
    expect(items[2]).toHaveAttribute("aria-current", "page");
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Projects" }));
    expect(onclick).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "New task" })).toBeTruthy();
  });
});

describe("PageHeader back", () => {
  it("is a button that calls back, or a link that goes there", async () => {
    const back = vi.fn();
    const { rerender } = render(PageHeader, {
      props: { title: "Site visit", back },
    });
    await userEvent.setup().click(screen.getByRole("button", { name: "Back" }));
    expect(back).toHaveBeenCalledOnce();
    await rerender({ back: "/notes", labels: { back: "Back to notes" } });
    expect(screen.getByRole("link", { name: "Back to notes" })).toHaveAttribute(
      "href",
      "/notes",
    );
  });

  it("puts a large title under the bar, still the one h1", () => {
    const { container } = render(PageHeader, {
      props: { title: "Site visit", back: "/notes", size: "lg" },
    });
    expect(container.querySelector(".mica-page-header")).toHaveClass("tall");
    const title = screen.getByRole("heading", { level: 1 });
    expect(title.closest(".mica-page-header-bar")).toBeNull();
  });
});

describe("Subhead", () => {
  it("is a heading with a count", () => {
    render(Subhead, { props: { title: "Due this week", count: 4, level: 3 } });
    expect(
      screen.getByRole("heading", { level: 3, name: /Due this week\s*4/ }),
    ).toBeTruthy();
  });

  it("centers its actions on the row, whatever their heights", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "Subhead.svelte"), "utf8");
    const actions = source.match(/\.mica-subhead-actions \{([^}]*)\}/)![1]!;
    expect(actions).toContain("align-items: center;");
  });

  it("takes a large size, md by default", () => {
    const { container, unmount } = render(PageHeader, {
      props: { title: "Today" },
    });
    expect(container.querySelector(".mica-page-header")).toHaveClass("md");
    unmount();
    render(PageHeader, {
      props: { title: "Today", description: "Sunday, December 20", size: "lg" },
    });
    const header = screen
      .getByRole("heading", { level: 1, name: "Today" })
      .closest(".mica-page-header");
    expect(header).toHaveClass("lg");
    expect(screen.getByText("Sunday, December 20")).toBeTruthy();
  });

  it("lines a large title up with the rows below it", () => {
    const dir = dirname(fileURLToPath(import.meta.url));
    const header = readFileSync(join(dir, "PageHeader.svelte"), "utf8");
    const row = readFileSync(join(dir, "../lists/RowCore.svelte"), "utf8");
    const rowSide = row.match(/padding: 0 (var\(--mica-space-\d\))/)![1]!;
    const bar = header.match(/\.lg \.mica-page-header-bar \{([^}]*)\}/)![1]!;
    expect(bar).toContain(`padding: var(--mica-space-6) ${rowSide} `);
  });
});
