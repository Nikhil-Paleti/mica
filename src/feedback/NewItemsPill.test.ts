import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import NewItemsPill from "./NewItemsPill.svelte";

describe("NewItemsPill", () => {
  it("shows nothing until there is something new", () => {
    render(NewItemsPill, { props: { count: 0, onclick: () => {} } });
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("says how many and what, and announces it", async () => {
    const onclick = vi.fn();
    const { rerender } = render(NewItemsPill, {
      props: { count: 3, noun: "posts", onclick },
    });
    const pill = screen.getByRole("button", { name: "3 new posts" });
    expect(screen.getByRole("status")).toContainElement(pill);
    await userEvent.click(pill);
    expect(onclick).toHaveBeenCalledOnce();
    await rerender({ count: 140, noun: undefined, onclick });
    expect(screen.getByRole("button", { name: "99+ new" })).toBeTruthy();
  });
});
