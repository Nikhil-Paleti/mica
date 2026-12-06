import { fireEvent, render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import DialogHarness from "./fixtures/DialogHarness.svelte";
import { MODAL_ATTR } from "./modal";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

async function openIt(props = {}) {
  const user = userEvent.setup();
  render(DialogHarness, { props });
  const opener = screen.getByRole("button", { name: "Open" });
  await user.click(opener);
  return { user, opener };
}

describe("Dialog", () => {
  it("opens as a named, described modal and takes focus", async () => {
    await openIt();
    const dialog = screen.getByRole("dialog", { name: "Delete issue" });
    expect(dialog).toHaveAttribute("open");
    expect(dialog).toHaveAccessibleDescription("WRK-41 goes to the trash.");
    expect(dialog).toHaveAttribute(MODAL_ATTR);
    expect(dialog).toHaveFocus();
  });

  it("closes from its close button, updates open, calls onclose and returns focus", async () => {
    const onclose = vi.fn();
    const { user, opener } = await openIt({ onclose });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onclose).toHaveBeenCalledOnce();
    expect(opener).toHaveFocus();
  });

  it("closes when the app sets open to false", async () => {
    const { user } = await openIt();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("closes on Escape", async () => {
    const { user } = await openIt();
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("closes on a press outside, not inside", async () => {
    await openIt();
    const dialog = screen.getByRole("dialog");
    await fireEvent.pointerDown(screen.getByText("Delete issue"));
    await fireEvent.click(screen.getByText("Delete issue"));
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await fireEvent.pointerDown(dialog);
    await fireEvent.click(dialog);
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("as an alert: alertdialog, no close button, outside press does nothing", async () => {
    await openIt({ alert: true });
    const dialog = screen.getByRole("alertdialog", { name: "Delete issue" });
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await fireEvent.pointerDown(dialog);
    await fireEvent.click(dialog);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("keeps keys from app shortcuts but not from handlers inside it", async () => {
    const onfieldkey = vi.fn();
    const { user } = await openIt({ onfieldkey });
    const onDocument = vi.fn();
    const onWindow = vi.fn();
    document.addEventListener("keydown", onDocument);
    window.addEventListener("keydown", onWindow);
    cleanups.push(() => {
      document.removeEventListener("keydown", onDocument);
      window.removeEventListener("keydown", onWindow);
    });
    await user.click(screen.getByRole("textbox", { name: "Reason" }));
    await user.keyboard("dup{Enter}");
    expect(onfieldkey).toHaveBeenCalledWith("Enter");
    expect(screen.getByRole("textbox")).toHaveValue("dup");
    expect(onDocument).not.toHaveBeenCalled();
    expect(onWindow).not.toHaveBeenCalled();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(onDocument).toHaveBeenCalled();
  });

  it("opens a Select inside it above the dialog, not behind", async () => {
    const { user } = await openIt();
    await user.click(screen.getByRole("button", { name: /Status/ }));
    const listbox = screen.getByRole("listbox");
    expect(screen.getByRole("dialog")).toContainElement(listbox);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });
});
