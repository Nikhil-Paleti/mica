import { render, screen } from "@testing-library/svelte";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import IconChip from "./IconChip.svelte";

describe("IconChip", () => {
  it("is decoration with an icon tinted by a hue", () => {
    const { container } = render(IconChip, {
      props: { icon: "star", color: "purple" },
    });
    const chip = container.querySelector(".mica-icon-chip") as HTMLElement;
    expect(chip).toHaveAttribute("aria-hidden", "true");
    expect(chip.style.getPropertyValue("--chip-soft")).toBe(
      "var(--mica-label-purple-soft)",
    );
    expect(chip.style.getPropertyValue("--chip-text")).toBe(
      "var(--mica-label-purple-text)",
    );
    expect(chip.querySelector("[data-icon='star']")).not.toBeNull();
  });

  it("is a named image with a label and draws children without an icon", () => {
    const children = createRawSnippet(() => ({
      render: () => "<b>R</b>",
    }));
    render(IconChip, { props: { label: "Reading", size: "lg", children } });
    const chip = screen.getByRole("img", { name: "Reading" });
    expect(chip).toHaveClass("lg");
    expect(chip).toHaveTextContent("R");
  });

  it("has an xs size for menu and nav rows, with a 14px icon", () => {
    const { container } = render(IconChip, {
      props: { icon: "star", size: "xs" },
    });
    const chip = container.querySelector(".mica-icon-chip") as HTMLElement;
    expect(chip).toHaveClass("xs");
    const icon = chip.querySelector("[data-icon='star']") as HTMLElement;
    expect(icon.getAttribute("style")).toContain("--mica-icon-sm");
  });
});
