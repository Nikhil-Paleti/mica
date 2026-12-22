import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ChipSetHarness from "./fixtures/ChipSetHarness.svelte";

describe("ChipSet", () => {
  it("is a named group whose arrows, Home and End move between its buttons", async () => {
    const onkeydown = vi.fn();
    const user = userEvent.setup();
    render(ChipSetHarness, { props: { onkeydown } });
    expect(screen.getByRole("group", { name: "Filters" })).toBeInTheDocument();
    const one = screen.getByRole("button", { name: "One" });
    const three = screen.getByRole("link", { name: "Three" });
    const four = screen.getByRole("button", { name: "Four" });
    await user.tab();
    expect(one).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(three).toHaveFocus();
    await user.keyboard("{End}");
    expect(four).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(four).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(three).toHaveFocus();
    await user.keyboard("{Home}");
    expect(one).toHaveFocus();
    // Its keys stay in it; the rest go on to the app.
    expect(onkeydown).not.toHaveBeenCalled();
    await user.keyboard("k");
    expect(onkeydown).toHaveBeenCalledOnce();
  });
});
