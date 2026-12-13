import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Toaster from "./Toaster.svelte";
import { dismiss, toast, toasts } from "./toast.svelte";

afterEach(() => {
  for (const t of [...toasts]) dismiss(t.id);
  vi.useRealTimers();
});

describe("toast", () => {
  it("shows a status with an action that runs once and closes", async () => {
    render(Toaster);
    const undo = vi.fn();
    flushSync(() =>
      toast("Moved WRK-12 to Done", { action: { label: "Undo", run: undo } }),
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Moved WRK-12 to Done");
    await userEvent.setup().click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
  });

  it("goes after its time, but problems stay and read as alerts", async () => {
    vi.useFakeTimers();
    render(Toaster);
    flushSync(() => {
      toast("Saved", { duration: 1000 });
      toast("Couldn't sync. Retrying.", { tone: "problem" });
    });
    expect(toasts).toHaveLength(2);
    vi.advanceTimersByTime(1100);
    expect(toasts.map((t) => t.text)).toEqual(["Couldn't sync. Retrying."]);
    flushSync();
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't sync");
  });

  it("replaces a toast with the same id and keeps at most three", () => {
    toast("Syncing", { id: "sync" });
    toast("Synced", { id: "sync" });
    expect(toasts.map((t) => t.text)).toEqual(["Synced"]);
    toast("a");
    toast("b");
    toast("c");
    expect(toasts.map((t) => t.text)).toEqual(["a", "b", "c"]);
  });
});
