import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SheetHarness from "./fixtures/SheetHarness.svelte";
import { MODAL_ATTR } from "../utils/modal";

async function openIt(props = {}) {
  // A modal sheet makes the page behind it ignore the pointer.
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(SheetHarness, { props });
  const opener = screen.getByRole("button", { name: "Open" });
  await user.click(opener);
  await screen.findByRole("dialog");
  return { user, opener };
}

// Bits UI checks where the pointer is, so press well away from the panel.
const pressOutside = (user: ReturnType<typeof userEvent.setup>) =>
  user.pointer({
    keys: "[MouseLeft]",
    target: document.body,
    coords: { clientX: 900, clientY: 700 },
  });

describe("Sheet", () => {
  it("opens as a named modal panel with its header, actions and footer", async () => {
    await openIt();
    const sheet = screen.getByRole("dialog", { name: "ENG-41 Opaque panel" });
    expect(sheet).toHaveAttribute("data-state", "open");
    expect(sheet).toHaveAttribute("aria-modal", "true");
    expect(sheet).toHaveAttribute(MODAL_ATTR);
    expect(sheet).toHaveClass("modal");
    expect(
      screen.getByRole("heading", { name: "ENG-41 Opaque panel" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Star" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
    const field = screen.getByRole("textbox", { name: "Title" });
    await waitFor(() => expect(field).toHaveFocus());
  });

  it("closes from its close button and returns focus", async () => {
    const onclose = vi.fn();
    const { user, opener } = await openIt({ onclose });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await waitFor(() => expect(onclose).toHaveBeenCalledOnce());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("closes on Escape", async () => {
    const { user } = await openIt();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("closes on a press on the scrim, not inside the panel", async () => {
    const { user } = await openIt();
    await user.click(screen.getByRole("textbox", { name: "Title" }));
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await pressOutside(user);
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("closed"),
    );
  });

  it("can stay beside the page without a scrim", async () => {
    const { user } = await openIt({ modal: false });
    const sheet = screen.getByRole("dialog");
    expect(sheet).not.toHaveAttribute(MODAL_ATTR);
    expect(sheet).not.toHaveAttribute("aria-modal");
    expect(sheet).not.toHaveClass("modal");
    await pressOutside(user);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  // jsdom's window is 1024px wide.
  it("is a side panel at or above fullscreenBelow", async () => {
    await openIt({ fullscreenBelow: 760 });
    expect(screen.getByRole("dialog")).not.toHaveClass("full");
  });

  it("takes the whole screen below fullscreenBelow", async () => {
    await openIt({ fullscreenBelow: 1100 });
    expect(screen.getByRole("dialog")).toHaveClass("full");
  });

  describe("bottom", () => {
    const open = () => openIt({ fullscreenBelow: 1100, bottom: true });
    const tallContent = (sheet: HTMLElement) =>
      Object.defineProperty(
        sheet.querySelector(".mica-panel-body")!,
        "scrollHeight",
        { value: 900 },
      );

    it("only shows below fullscreenBelow", async () => {
      await openIt({ fullscreenBelow: 760, bottom: true });
      expect(screen.getByRole("dialog")).not.toHaveClass("bottom");
      expect(screen.queryByRole("button", { name: "Drag handle" })).toBeNull();
      expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
    });

    it("closes from its handle when there is no more to show", async () => {
      const { user, opener } = await open();
      const sheet = screen.getByRole("dialog");
      expect(sheet).toHaveClass("bottom");
      expect(sheet).not.toHaveClass("full");
      expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
      await user.click(screen.getByRole("button", { name: "Drag handle" }));
      expect(screen.getByTestId("state")).toHaveTextContent("closed");
      await waitFor(() => expect(opener).toHaveFocus());
    });

    it("grows from its handle first when there is, then closes", async () => {
      const { user } = await open();
      const sheet = screen.getByRole("dialog");
      tallContent(sheet);
      const handle = screen.getByRole("button", { name: "Drag handle" });
      expect(handle).toHaveAttribute("aria-expanded", "false");
      handle.focus();
      await user.keyboard("{Enter}");
      expect(sheet).toHaveAttribute("data-tall");
      expect(handle).toHaveAttribute("aria-expanded", "true");
      await user.keyboard("{Enter}");
      expect(screen.getByTestId("state")).toHaveTextContent("closed");
    });

    it("follows a drag and settles at the nearest height", async () => {
      await open();
      const sheet = screen.getByRole("dialog");
      tallContent(sheet);
      const handle = screen.getByRole("button", { name: "Drag handle" });
      // The sheet's top on the screen, 768px high in jsdom.
      let top = 384;
      sheet.getBoundingClientRect = () =>
        DOMRect.fromRect({
          y: top,
          width: 400,
          height: Math.max(384, 768 - top),
        });
      const drag = async (to: number, touch = false) => {
        await fireEvent.pointerDown(handle, { button: 0, clientY: top });
        await fireEvent.pointerMove(handle, { clientY: to });
        expect(sheet).toHaveAttribute("data-pulled");
        expect(sheet.style.getPropertyValue("--pull")).toBe(`${to - top}px`);
        top = to;
        await fireEvent.pointerCancel(handle, { clientY: to });
        if (!touch) await fireEvent.click(handle);
        expect(sheet).not.toHaveAttribute("data-pulled");
        await new Promise((done) => setTimeout(done));
      };
      await drag(200);
      expect(sheet).toHaveAttribute("data-tall");
      expect(sheet.style.getPropertyValue("--pull")).toBe("0px");
      await drag(400, true);
      expect(sheet).not.toHaveAttribute("data-tall");
      expect(screen.getByTestId("state")).toHaveTextContent("open");
      await fireEvent.click(handle);
      expect(sheet).toHaveAttribute("data-tall");
      await drag(700);
      expect(screen.getByTestId("state")).toHaveTextContent("closed");
    });
  });
});
