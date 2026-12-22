import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { accents } from "../foundations";
import AccentPicker from "./AccentPicker.svelte";

describe("AccentPicker", () => {
  it("is a named group with a radio per accent, each in its own color", () => {
    render(AccentPicker, {
      label: "Color",
      description: "For this space",
      value: "green",
    });
    const group = screen.getByRole("radiogroup", { name: "Color" });
    expect(group).toHaveAccessibleDescription("For this space");
    const radios = within(group).getAllByRole("radio");
    expect(
      radios.map((r) => r.querySelector("[data-mica-accent][data-theme]")),
    ).not.toContain(null);
    expect(
      radios.map((r) =>
        r.querySelector("[data-mica-accent]")!.getAttribute("data-mica-accent"),
      ),
    ).toEqual([...accents]);
    expect(radios.filter((r) => r.querySelector("svg"))).toEqual([
      screen.getByRole("radio", { name: "Green", checked: true }),
    ]);
  });

  it("reports a click and an arrow key, and leaves the page alone", async () => {
    const onchange = vi.fn();
    const onkeydown = vi.fn();
    render(AccentPicker, { label: "Color", value: "blue", onchange });
    document.addEventListener("keydown", onkeydown);
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: "Green" }));
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "Cyan" })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    document.removeEventListener("keydown", onkeydown);
    expect(screen.getByRole("radio", { name: "Blue" })).toBeChecked();
    expect(onchange.mock.calls).toEqual([["green"], ["cyan"], ["blue"]]);
    expect(onkeydown).not.toHaveBeenCalled();
    expect(document.documentElement).not.toHaveAttribute("data-mica-accent");
  });

  it("starts with none chosen, and can be turned off", async () => {
    const onchange = vi.fn();
    render(AccentPicker, { label: "Color", disabled: true, onchange });
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
    await userEvent.click(screen.getByRole("radio", { name: "Red" }));
    expect(onchange).not.toHaveBeenCalled();
  });

  it("takes the colors' names in another language", () => {
    render(AccentPicker, { label: "Farbe", labels: { blue: "Blau" } });
    expect(screen.getByRole("radio", { name: "Blau" })).toBeVisible();
    expect(screen.getByRole("radio", { name: "Violet" })).toBeVisible();
  });
});
