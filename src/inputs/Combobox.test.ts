import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ComboboxHarness from "./fixtures/ComboboxHarness.svelte";

describe("Combobox", () => {
  it("opens on focus with every option and the current one active", async () => {
    render(ComboboxHarness, { props: { value: "mica" } });
    const box = screen.getByRole("combobox", { name: "Project" });
    expect(box).toHaveValue("mica");
    await userEvent.setup({ pointerEventsCheck: 0 }).click(box);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findAllByRole("option")).toHaveLength(4);
    await waitFor(() => {
      const active = box.getAttribute("aria-activedescendant")!;
      expect(document.getElementById(active)).toHaveTextContent("mica");
    });
  });

  it("filters as you type, highlights, and picks with Enter", async () => {
    render(ComboboxHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const box = screen.getByRole("combobox");
    await user.click(box);
    await user.keyboard("web");
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("Website");
    expect(options[0]!.querySelector("mark")).toHaveTextContent("Web");
    await user.keyboard("{Enter}");
    expect(screen.getByText("value Website")).toBeTruthy();
    expect(box).toHaveValue("Website");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "false"));
  });

  it("finds by keywords and skips disabled options with arrows", async () => {
    render(ComboboxHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("design");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Escape}");
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(screen.getByText("value Website")).toBeTruthy();
  });

  it("offers to create what was typed", async () => {
    const oncreate = vi.fn();
    render(ComboboxHarness, { props: { oncreate } });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("combobox"));
    await user.keyboard("Garage");
    expect(
      screen.getByRole("option", { name: "Create “Garage”" }),
    ).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(oncreate).toHaveBeenCalledWith("Garage");
  });

  it("keeps typed keys from app shortcuts and closes on Escape", async () => {
    render(ComboboxHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const onDocument = vi.fn();
    document.addEventListener("keydown", onDocument);
    const box = screen.getByRole("combobox");
    await user.click(box);
    await user.keyboard("c{Escape}");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "false"));
    expect(box).toHaveFocus();
    expect(onDocument).not.toHaveBeenCalled();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(onDocument).toHaveBeenCalled();
    document.removeEventListener("keydown", onDocument);
  });

  it("keeps the current option on Enter, and typing replaces its label", async () => {
    render(ComboboxHarness, { props: { value: "mica" } });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const box = screen.getByRole("combobox");
    await user.click(box);
    await screen.findAllByRole("option");
    await user.keyboard("{Enter}");
    await waitFor(() => expect(box).toHaveAttribute("aria-expanded", "false"));
    expect(screen.getByText("value mica")).toBeTruthy();
    await user.click(document.body);
    await user.click(box);
    await user.keyboard("tes");
    expect(box).toHaveValue("tes");
  });

  it("opens from the arrow, closes from it, and keeps focus", async () => {
    const { container } = render(ComboboxHarness, { props: { value: "mica" } });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const box = screen.getByRole("combobox");
    const arrow = container.querySelector(".mica-combobox-chevron")!;
    const onblur = vi.fn();
    box.addEventListener("blur", onblur);
    await user.click(arrow);
    expect(box).toHaveFocus();
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(await screen.findAllByRole("option")).toHaveLength(4);
    await user.click(arrow);
    // Bits UI answers a press outside its list a moment later.
    await new Promise((done) => setTimeout(done, 50));
    expect(box).toHaveAttribute("aria-expanded", "false");
    // It still has focus, so opening can't rely on a focus event.
    await user.click(arrow);
    expect(box).toHaveAttribute("aria-expanded", "true");
    expect(onblur).not.toHaveBeenCalled();
  });

  it("opens from the box's padding, but not while disabled", async () => {
    const { container, rerender } = render(ComboboxHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const input = screen.getByRole("combobox");
    const box = container.querySelector(".mica-combobox")!;
    await user.click(box);
    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    await rerender({ disabled: true });
    await user.click(box);
    expect(input).toHaveAttribute("aria-expanded", "false");
  });
});
