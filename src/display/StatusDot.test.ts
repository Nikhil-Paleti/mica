import { render, screen } from "@testing-library/svelte";
import { createRawSnippet, tick } from "svelte";
import { describe, expect, it } from "vitest";
import Stat from "./Stat.svelte";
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
      const text = dot.querySelector(".text") as HTMLElement;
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

describe("Stat", () => {
  it("is a group named by its label with the value", () => {
    render(Stat, {
      props: { label: "Done this week", value: 12, unit: "of 31" },
    });
    const group = screen.getByRole("group", { name: "Done this week" });
    expect(group).toHaveTextContent("12");
    expect(group).toHaveTextContent("of 31");
  });

  it("says which way a change went and whether it is good", () => {
    const { container } = render(Stat, {
      props: {
        label: "Focus",
        value: "4h",
        change: "+30m",
        trend: "up",
        good: true,
        detail: "Since Monday",
      },
    });
    const change = container.querySelector(".change") as HTMLElement;
    expect(change).toHaveTextContent("up +30m");
    expect(change.classList.contains("good")).toBe(true);
    expect(screen.getByText("Since Monday")).toBeTruthy();
  });

  it("leaves a change gray when it's neither good nor bad, and draws an aside", () => {
    const aside = createRawSnippet(() => ({
      render: () => "<i data-aside></i>",
    }));
    const { container } = render(Stat, {
      props: { label: "Open", value: 7, change: "0", trend: "flat", aside },
    });
    const change = container.querySelector(".change") as HTMLElement;
    expect(change.className).not.toMatch(/good|bad/);
    expect(container.querySelector("[data-aside]")).not.toBeNull();
  });
});
