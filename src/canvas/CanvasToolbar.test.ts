import { fireEvent, render, screen } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { iconPath } from "../icons/icons";
import ToolbarHarness from "./fixtures/ToolbarHarness.svelte";

const out = (key: string) =>
  document.querySelector("output")!.getAttribute(`data-${key}`);
const bar = () => screen.getByRole("toolbar", { name: "Canvas tools" });
const button = (name: string) => screen.getByRole("button", { name });
const tool = (name: string) => screen.getByRole("radio", { name });

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private seen: () => void) {}
      observe() {
        this.seen();
      }
      disconnect() {}
    },
  );
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(600);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("CanvasToolbar", () => {
  it("has Select and Pan by default, one pressed at a time", async () => {
    const ontool = vi.fn();
    render(ToolbarHarness, { props: { ontool } });
    expect(bar()).toBeInTheDocument();
    expect(tool("Select")).toHaveAttribute("aria-checked", "true");
    expect(tool("Pan")).toHaveAttribute("aria-keyshortcuts", "H");
    await fireEvent.click(tool("Pan"));
    expect(out("tool")).toBe("pan");
    expect(ontool).toHaveBeenCalledWith("pan");
    // Pressing the pressed tool again keeps it pressed.
    await fireEvent.click(tool("Pan"));
    expect(out("tool")).toBe("pan");
  });

  it("takes the app's tools, with the canvas icons", () => {
    render(ToolbarHarness, {
      props: {
        tools: [
          { value: "select", label: "Select", icon: "cursor" },
          { value: "frame", label: "Frame", icon: "frame" },
        ],
      },
    });
    expect(
      tool("Frame").querySelector("[data-icon=frame] path"),
    ).not.toBeNull();
    expect(iconPath("pan")).toBeTruthy();
  });

  it("zooms, and shows the zoom the canvas is at as pressed", async () => {
    render(ToolbarHarness);
    expect(button("100%")).toHaveAttribute("aria-pressed", "true");
    await fireEvent.click(button("50%"));
    expect(out("scale")).toBe("0.5");
    expect(button("50%")).toHaveAttribute("aria-pressed", "true");
    expect(button("100%")).toHaveAttribute("aria-pressed", "false");
    await fireEvent.click(button("Overview"));
    // A 400 by 200 item fits a 1000 by 600 view at 100%, no larger.
    expect(out("scale")).toBe("1");
    expect(button("Overview")).toHaveAttribute("aria-pressed", "true");
    // Only Overview shows pressed, though the fit lands at 100%.
    expect(button("100%")).toHaveAttribute("aria-pressed", "false");
    // An icon stands in for its words on a narrow canvas.
    expect(
      button("Overview").querySelector("[data-icon=fit] path"),
    ).not.toBeNull();
  });

  it("takes its own zooms and words", () => {
    render(ToolbarHarness, {
      props: {
        zooms: [{ label: "25%", scale: 0.25 }],
        labels: { toolbar: "Tools", select: "Pick" },
      },
    });
    expect(screen.getByRole("toolbar", { name: "Tools" })).toBeInTheDocument();
    expect(tool("Pick")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "50%" })).toBeNull();
    expect(button("25%")).toBeInTheDocument();
  });
});
