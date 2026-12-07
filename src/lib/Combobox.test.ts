import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ComboboxHarness from "./fixtures/ComboboxHarness.svelte";

describe("Combobox", () => {
  it("opens on focus with every option and the current one active", async () => {
    render(ComboboxHarness, { props: { value: "mica" } });
    const box = screen.getByRole("combobox", { name: "Project" });
    expect(box).toHaveValue("mica");
    await userEvent.setup().click(box);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option")).toHaveLength(4);
    const active = box.getAttribute("aria-activedescendant")!;
    expect(document.getElementById(active)).toHaveTextContent("mica");
  });

  it("filters as you type, highlights, and picks with Enter", async () => {
    render(ComboboxHarness);
    const user = userEvent.setup();
    const box = screen.getByRole("combobox");
    await user.click(box);
    await user.keyboard("tes");
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("tessera");
    expect(options[0]!.querySelector("mark")).toHaveTextContent("tes");
    await user.keyboard("{Enter}");
    expect(screen.getByText("value tessera")).toBeTruthy();
    expect(box).toHaveValue("tessera");
    expect(box).toHaveAttribute("aria-expanded", "false");
  });

  it("finds by keywords and skips disabled options with arrows", async () => {
    render(ComboboxHarness);
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("design");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Escape}");
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(screen.getByText("value tessera")).toBeTruthy();
  });

  it("offers to create what was typed", async () => {
    const oncreate = vi.fn();
    render(ComboboxHarness, { props: { oncreate } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("Garage");
    expect(
      screen.getByRole("option", { name: "Create “Garage”" }),
    ).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(oncreate).toHaveBeenCalledWith("Garage");
  });
});
