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
    expect(button.style.maxWidth).toBe("240px");
    await userEvent.setup().click(button);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("is a link with href, and plain text with neither", () => {
    const { unmount } = render(ParentLine, {
      props: { ...parent, href: "#OPS-3", maxWidth: 160 },
    });
    const link = screen.getByRole("link", { name: /Sub-task of OPS-3/ });
    expect(link).toHaveAttribute("href", "#OPS-3");
    expect(link.style.maxWidth).toBe("160px");
    unmount();
    render(ParentLine, { props: parent });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("OPS-3")).toHaveClass("mica-parent-line-tag");
  });
});
