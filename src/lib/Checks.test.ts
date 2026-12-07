import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import ChecksHarness from "./fixtures/ChecksHarness.svelte";

describe("Checkbox", () => {
  it("is a labelled checkbox that binds checked", async () => {
    render(ChecksHarness);
    const box = screen.getByRole("checkbox", { name: "Buy milk" });
    expect(box).not.toBeChecked();
    await userEvent.setup().click(screen.getByText("Buy milk"));
    expect(box).toBeChecked();
    expect(screen.getByText(/done true/)).toBeTruthy();
  });

  it("shows indeterminate until clicked", async () => {
    render(ChecksHarness);
    const all = screen.getByRole("checkbox", { name: "Select all" });
    expect(all).toHaveAttribute("aria-checked", "mixed");
    await userEvent.setup().click(all);
    expect(all).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/some false/)).toBeTruthy();
  });
});

describe("Switch", () => {
  it("is a switch with a label and description, toggled by Space", async () => {
    render(ChecksHarness);
    const sw = screen.getByRole("switch", { name: "Work offline" });
    expect(sw).toHaveAccessibleDescription("Keeps a copy on this device");
    sw.focus();
    await userEvent.setup().keyboard(" ");
    expect(sw).toHaveAttribute("aria-checked", "true");
    expect(screen.getByText(/sync true/)).toBeTruthy();
  });

  it("passes disabled through", () => {
    render(ChecksHarness);
    expect(screen.getByRole("switch", { name: "Locked" })).toBeDisabled();
  });
});
