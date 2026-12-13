import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ButtonHarness from "./fixtures/ButtonHarness.svelte";

describe("Button", () => {
  it("is a type=button that calls onclick, named by its text only", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("type", "button");
    expect(save).toHaveClass("secondary", "md");
    await userEvent.setup().click(save);
    expect(onclick).toHaveBeenCalledOnce();
  });

  it("takes a variant and size", () => {
    render(ButtonHarness, { props: { variant: "primary", size: "lg" } });
    expect(screen.getByRole("button", { name: "Save" })).toHaveClass(
      "primary",
      "lg",
    );
  });

  it("does nothing when disabled", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick, disabled: true } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toBeDisabled();
    await userEvent.setup().click(save);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("is busy and blocks presses while loading", async () => {
    const onclick = vi.fn();
    render(ButtonHarness, { props: { onclick, loading: true } });
    const save = screen.getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("aria-busy", "true");
    expect(save).toBeDisabled();
    await userEvent.setup().click(save);
    expect(onclick).not.toHaveBeenCalled();
  });

  it("names icon-only buttons with label", () => {
    render(ButtonHarness);
    expect(screen.getByRole("button", { name: "Settings" })).toHaveClass(
      "icon-only",
      "ghost",
    );
  });

  it("renders a link when given href", () => {
    render(ButtonHarness, { props: { href: "/docs", variant: "primary" } });
    const link = screen.getByRole("link", { name: "Open docs" });
    expect(link).toHaveAttribute("href", "/docs");
    expect(link).toHaveClass("mica-button", "primary");
  });
});
