import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SheetHarness from "./fixtures/SheetHarness.svelte";
import { MODAL_ATTR } from "./modal";

async function openIt(props = {}) {
  const user = userEvent.setup();
  render(SheetHarness, { props });
  const opener = screen.getByRole("button", { name: "Open" });
  await user.click(opener);
  return { user, opener };
}

describe("Sheet", () => {
  it("opens as a named modal panel with its header, actions and footer", async () => {
    await openIt();
    const sheet = screen.getByRole("dialog", { name: "WRK-41 Opaque panel" });
    expect(sheet).toHaveAttribute("open");
    expect(sheet).toHaveAttribute(MODAL_ATTR);
    expect(sheet).toHaveClass("modal");
    expect(
      screen.getByRole("heading", { name: "WRK-41 Opaque panel" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Star" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Title" })).toHaveFocus();
  });

  it("closes from its close button and returns focus", async () => {
    const onclose = vi.fn();
    const { user, opener } = await openIt({ onclose });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(onclose).toHaveBeenCalledOnce();
    expect(opener).toHaveFocus();
  });

  it("closes on Escape", async () => {
    const { user } = await openIt();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("closes on a press on the scrim, not inside the panel", async () => {
    await openIt();
    const sheet = screen.getByRole("dialog");
    const title = screen.getByRole("textbox", { name: "Title" });
    await fireEvent.pointerDown(title);
    await fireEvent.click(title);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await fireEvent.pointerDown(sheet);
    await fireEvent.click(sheet);
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("can stay beside the page without a scrim", async () => {
    await openIt({ modal: false });
    const sheet = screen.getByRole("dialog");
    expect(sheet).not.toHaveAttribute(MODAL_ATTR);
    expect(sheet).not.toHaveClass("modal");
    await fireEvent.pointerDown(sheet);
    await fireEvent.click(sheet);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });
});
