import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import Toaster from "./Toaster.svelte";
import {
  dismiss,
  keepToastsClear,
  toast,
  toastClearance,
  toasts,
} from "./toast.svelte";

afterEach(() => {
  for (const t of [...toasts]) dismiss(t.id);
  vi.useRealTimers();
});

describe("toast", () => {
  it("shows a status with an action that runs once and closes", async () => {
    render(Toaster);
    const undo = vi.fn();
    flushSync(() =>
      toast("Moved ENG-12 to Done", { action: { label: "Undo", run: undo } }),
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Moved ENG-12 to Done");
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

describe("keepToastsClear", () => {
  it("lifts the toasts at the bottom above a bar marked at the screen's foot", () => {
    const bar = document.createElement("div");
    document.body.append(bar);
    vi.spyOn(bar, "getBoundingClientRect").mockReturnValue(
      DOMRect.fromRect({
        x: innerWidth / 2 - 250,
        y: innerHeight - 76,
        width: 200,
        height: 60,
      }),
    );
    expect(toastClearance()).toBe(0);
    const release = keepToastsClear(bar);
    expect(toastClearance()).toBe(76);
    // Off to the right of the middle stack, it doesn't count there.
    expect(toastClearance(true)).toBe(0);
    release();
    expect(toastClearance()).toBe(0);
    bar.remove();
  });
});
