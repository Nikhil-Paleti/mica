import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Kbd from "./Kbd.svelte";

describe("Kbd", () => {
  it("draws one cap per key and reads them as words", () => {
    const { container } = render(Kbd, { props: { keys: ["⌘", "⇧", "K"] } });
    const kbd = container.querySelector("kbd")!;
    expect(kbd.querySelectorAll(".mica-kbd-cap")).toHaveLength(3);
    expect(kbd).toHaveAttribute("aria-label", "Command Shift K");
  });

  it("has an accessible name screen readers read", () => {
    render(Kbd, { props: { keys: ["⌘", "K"] } });
    expect(screen.getByRole("img", { name: "Command K" })).toBeTruthy();
  });

  it("takes a single key and a variant", () => {
    const { container } = render(Kbd, {
      props: { keys: "C", variant: "outline", size: "md" },
    });
    expect(container.querySelector("kbd")).toHaveClass("outline", "md");
    expect(container.querySelector(".mica-kbd-cap")).toHaveTextContent("C");
  });

  it("draws a sequence with 'then' between its steps", () => {
    const { container } = render(Kbd, {
      props: { keys: [["G"], ["⇧", "I"]] },
    });
    const kbd = container.querySelector("kbd")!;
    expect(kbd.querySelectorAll(".mica-kbd-cap")).toHaveLength(3);
    expect(kbd.querySelectorAll(".mica-kbd-then")).toHaveLength(1);
    expect(kbd).toHaveAttribute("aria-label", "G then Shift I");
  });
});
