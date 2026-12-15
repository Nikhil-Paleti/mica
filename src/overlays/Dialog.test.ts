import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import DialogHarness from "./fixtures/DialogHarness.svelte";
import { MODAL_ATTR } from "../utils/modal";

const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

async function openIt(props: { alert?: boolean; [key: string]: unknown } = {}) {
  // An open dialog is modal: the page behind it ignores the pointer.
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(DialogHarness, { props });
  const opener = screen.getByRole("button", { name: "Open" });
  await user.click(opener);
  await screen.findByRole(props.alert ? "alertdialog" : "dialog");
  return { user, opener };
}

// Bits UI checks where the pointer is, so press well away from the dialog.
const pressOutside = (user: ReturnType<typeof userEvent.setup>) =>
  user.pointer({
    keys: "[MouseLeft]",
    target: document.body,
    coords: { clientX: 900, clientY: 700 },
  });

describe("Dialog", () => {
  it("opens as a named, described modal and takes focus", async () => {
    await openIt();
    const dialog = screen.getByRole("dialog", { name: "Delete issue" });
    expect(dialog).toHaveAttribute("data-state", "open");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("ENG-41 goes to the trash.");
    expect(dialog).toHaveAttribute(MODAL_ATTR);
    await waitFor(() => expect(dialog).toHaveFocus());
  });

  it("closes from its close button, updates open, calls onclose and returns focus", async () => {
    const onclose = vi.fn();
    const { user, opener } = await openIt({ onclose });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(onclose).toHaveBeenCalledOnce());
    await waitFor(() => expect(opener).toHaveFocus());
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
    const { user } = await openIt();
    await user.click(screen.getByText("Delete issue"));
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    await pressOutside(user);
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("closed"),
    );
  });

  it("as an alert: alertdialog, no close button, outside press does nothing", async () => {
    const { user } = await openIt({ alert: true });
    screen.getByRole("alertdialog", { name: "Delete issue" });
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await pressOutside(user);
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

  it("is a form with onsubmit: Enter in a field and the submit button both submit", async () => {
    const onsubmit = vi.fn();
    const { user } = await openIt({ onsubmit });
    expect(
      screen.getByRole("dialog").querySelector("form.mica-dialog-content"),
    ).not.toBeNull();
    await user.click(screen.getByRole("textbox", { name: "Reason" }));
    await user.keyboard("dup{Enter}");
    expect(onsubmit).toHaveBeenCalledOnce();
    expect(onsubmit.mock.lastCall?.[0].defaultPrevented).toBe(true);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onsubmit).toHaveBeenCalledTimes(2);
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("has no form without onsubmit", async () => {
    await openIt();
    expect(screen.getByRole("dialog").querySelector("form")).toBeNull();
  });

  it("opens a Select inside it, and Escape closes only the Select", async () => {
    const { user } = await openIt();
    await user.click(screen.getByRole("combobox", { name: /Status/ }));
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });
});
