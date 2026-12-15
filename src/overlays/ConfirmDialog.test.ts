import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import ConfirmHarness from "./fixtures/ConfirmHarness.svelte";

async function openIt(props: Record<string, unknown>) {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(ConfirmHarness, { props: props as never });
  await user.click(screen.getByRole("button", { name: "Open" }));
  await screen.findByRole("alertdialog");
  return user;
}

describe("ConfirmDialog", () => {
  it("asks as an alert, names the thing and starts on Cancel", async () => {
    await openIt({ onconfirm: vi.fn() });
    const dialog = screen.getByRole("alertdialog", { name: "Delete Garden?" });
    expect(dialog).toHaveClass("mica-confirm-dialog");
    expect(dialog).toHaveAccessibleDescription("Its 12 tasks are deleted too.");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus(),
    );
    expect(screen.getByRole("button", { name: "Delete space" })).toHaveClass(
      "danger",
    );
  });

  it("closes on Cancel without confirming", async () => {
    const onconfirm = vi.fn();
    const onclose = vi.fn();
    const user = await openIt({ onconfirm, onclose });
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(onconfirm).not.toHaveBeenCalled();
    await waitFor(() => expect(onclose).toHaveBeenCalledOnce());
  });

  it("confirms and closes", async () => {
    const onconfirm = vi.fn();
    const user = await openIt({ onconfirm });
    await user.click(screen.getByRole("button", { name: "Delete space" }));
    expect(onconfirm).toHaveBeenCalledOnce();
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
  });

  it("shows loading while a promise runs and closes when it resolves", async () => {
    let finish!: () => void;
    const onconfirm = vi.fn(() => new Promise<void>((r) => (finish = r)));
    const user = await openIt({ onconfirm });
    const button = screen.getByRole("button", { name: "Delete space" });
    await user.click(button);
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toBeDisabled();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(screen.getByTestId("state")).toHaveTextContent("open");
    finish();
    await waitFor(() =>
      expect(screen.getByTestId("state")).toHaveTextContent("closed"),
    );
  });

  it("stays open when the promise rejects", async () => {
    const onconfirm = vi.fn(() => Promise.reject(new Error("offline")));
    const user = await openIt({ onconfirm });
    const button = screen.getByRole("button", { name: "Delete space" });
    await user.click(button);
    await waitFor(() => expect(button).not.toBeDisabled());
    expect(screen.getByTestId("state")).toHaveTextContent("open");
  });

  it("blocks confirm while disabled", async () => {
    const onconfirm = vi.fn();
    const user = await openIt({ onconfirm });
    await user.type(screen.getByRole("textbox"), "lock");
    expect(screen.getByRole("button", { name: "Delete space" })).toBeDisabled();
  });

  it("takes a primary tone and its own Cancel word", async () => {
    await openIt({
      onconfirm: vi.fn(),
      tone: "primary",
      labels: { cancel: "Keep it" },
    });
    expect(screen.getByRole("button", { name: "Keep it" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete space" })).toHaveClass(
      "primary",
    );
  });
});
