import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ParentLine from "./ParentLine.svelte";

const parent = { tag: "OPS-3", title: "Plan the launch event" };

describe("ParentLine", () => {
  it("opens the parent when clicked", async () => {
    const onclick = vi.fn();
    render(ParentLine, { props: { ...parent, onclick } });
    const button = screen.getByRole("button", {
      name: "Sub-task of OPS-3, Plan the launch event",
    });
    expect(button).toHaveAttribute("title", button.getAttribute("aria-label"));
    expect(button.style.getPropertyValue("--max-width")).toBe("240px");
    await userEvent.setup().click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("is a link with href, and plain text with neither", () => {
    const { unmount } = render(ParentLine, {
      props: { ...parent, href: "#OPS-3", maxWidth: 160 },
    });
    const link = screen.getByRole("link", { name: /Sub-task of OPS-3/ });
    expect(link).toHaveAttribute("href", "#OPS-3");
    expect(link.style.getPropertyValue("--max-width")).toBe("160px");
    unmount();
    render(ParentLine, { props: parent });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("OPS-3")).toHaveClass("mica-parent-line-tag");
  });

  it("never grows past what holds it, so a long title ends in an ellipsis", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "ParentLine.svelte"), "utf8");
    const root = source.match(/\.mica-parent-line \{([^}]*)\}/)![1]!;
    expect(root).toContain("max-width: min(var(--max-width), 100%);");
    const title = source.match(/\.mica-parent-line-title \{([^}]*)\}/)![1]!;
    expect(title).toContain("text-overflow: ellipsis;");
  });
});
