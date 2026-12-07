import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ListHarness from "./fixtures/ListHarness.svelte";

describe("ListRow", () => {
  it("opens from its main text, with leading controls pressed on their own", async () => {
    const onopen = vi.fn();
    const ondone = vi.fn();
    render(ListHarness, { props: { onopen, ondone } });
    const user = userEvent.setup();
    const open = screen.getByRole("button", { name: "Opaque panel" });
    expect(open).toHaveAttribute("aria-current", "true");
    await user.click(open);
    expect(onopen).toHaveBeenCalledWith("41");
    await user.click(screen.getByRole("button", { name: "Done 41" }));
    expect(ondone).toHaveBeenCalledWith("41");
    expect(onopen).toHaveBeenCalledOnce();
  });

  it("is a link with href and plain text with neither", () => {
    render(ListHarness);
    expect(screen.getByRole("link", { name: "Glass dropdowns" })).toBeTruthy();
    expect(screen.getByText("Static row").tagName).toBe("SPAN");
  });
});

describe("ListGroup", () => {
  it("is a named section whose header folds it", async () => {
    render(ListHarness);
    const region = screen.getByRole("region", { name: "In progress" });
    const toggle = screen.getByRole("button", { name: /In progress/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(region.querySelectorAll("li")).toHaveLength(2);
    await userEvent.setup().click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("can be fixed open", () => {
    render(ListHarness);
    expect(screen.queryByRole("button", { name: /Notes/ })).toBeNull();
    expect(screen.getByRole("region", { name: "Notes" })).toBeTruthy();
  });
});
