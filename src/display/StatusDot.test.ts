import { render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import { describe, expect, it } from "vitest";
import StatusDot, { dotStates } from "./StatusDot.svelte";

describe("StatusDot", () => {
  it("shows its state and label", () => {
    const { container } = render(StatusDot, {
      props: { state: "ok", label: "Synced" },
    });
    const dot = container.querySelector("[data-state]") as HTMLElement;
    expect(dot.dataset.state).toBe("ok");
    expect(dot).toHaveTextContent("Synced");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("announces changes when live, and keeps a hidden label readable", async () => {
    const { rerender } = render(StatusDot, {
      props: { state: "busy", label: "Syncing", live: true, hideLabel: true },
    });
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Syncing");
    await rerender({ state: "error", label: "Offline" });
    expect(screen.getByRole("status")).toHaveTextContent("Offline");
    expect(screen.getByRole("status").dataset.state).toBe("error");
  });

  it("isn't a tab stop and marks a label cut short by its space", async () => {
    let resized: () => void = () => {};
    const real = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
    try {
      const { container } = render(StatusDot, {
        props: { state: "warn", label: "Sync delayed by the server" },
      });
      const dot = container.querySelector("[data-state]") as HTMLElement;
      expect(dot).not.toHaveAttribute("tabindex");
      expect(dot).not.toHaveAttribute("data-cut");
      const text = dot.querySelector(".mica-status-dot-text") as HTMLElement;
      Object.defineProperty(text, "scrollWidth", { value: 200 });
      Object.defineProperty(text, "clientWidth", { value: 80 });
      resized();
      await tick();
      expect(dot).toHaveAttribute("data-cut");
    } finally {
      globalThis.ResizeObserver = real;
    }
  });

  it("has five states", () => {
    expect(dotStates).toEqual(["ok", "busy", "warn", "error", "off"]);
  });
});
