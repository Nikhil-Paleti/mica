import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it, vi } from "vitest";
import ToggleButton from "./ToggleButton.svelte";

const text = (value: string) =>
  createRawSnippet(() => ({ render: () => `<span>${value}</span>` }));

describe("ToggleButton", () => {
  it("flips aria-pressed and reports it", async () => {
    const onchange = vi.fn();
    render(ToggleButton, { props: { children: text("Bold"), onchange } });
    const button = screen.getByRole("button", { name: "Bold" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    await userEvent.setup().click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    expect(onchange).toHaveBeenCalledWith(true);
  });

  it("is icon-only with a label", () => {
    render(ToggleButton, {
      props: { label: "Show done", icon: text("✓"), pressed: true },
    });
    const button = screen.getByRole("button", { name: "Show done" });
    expect(button).toHaveClass("icon-only");
    expect(button).toHaveAttribute("aria-pressed", "true");
  });
});
