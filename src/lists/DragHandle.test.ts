import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DragHandle from "./DragHandle.svelte";

describe("DragHandle", () => {
  it("calls ongrab, onstep, onrelease and onrevert from the keyboard", async () => {
    const ongrab = vi.fn();
    const onstep = vi.fn();
    const onrelease = vi.fn();
    const onrevert = vi.fn();
    render(DragHandle, { props: { ongrab, onstep, onrelease, onrevert } });
    const user = userEvent.setup();
    const handle = screen.getByRole("button", { name: "Drag to reorder" });
    handle.focus();
    await user.keyboard("{ArrowUp}");
    expect(onstep).not.toHaveBeenCalled();
    await user.keyboard(" ");
    expect(ongrab).toHaveBeenCalledOnce();
    expect(handle).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowUp}{ArrowLeft}");
    expect(onstep.mock.calls).toEqual([["up"], ["left"]]);
    await user.keyboard("{Enter}");
    expect(onrelease).toHaveBeenCalledOnce();
    await user.keyboard(" {Escape}");
    expect(onrevert).toHaveBeenCalledOnce();
    expect(handle).toHaveAttribute("aria-pressed", "false");
  });

  it("has no keyboard dragging or aria-pressed without handlers or a Board", async () => {
    render(DragHandle);
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-pressed");
  });

  it("is a named button with keyboard help, in the app's own words", () => {
    render(DragHandle, {
      props: {
        label: "Zum Sortieren ziehen",
        ongrab: () => {},
        labels: { help: "Leertaste hebt an." },
      },
    });
    const handle = screen.getByRole("button", {
      name: "Zum Sortieren ziehen",
    });
    expect(handle).toHaveAccessibleDescription("Leertaste hebt an.");
    expect(handle).toHaveAttribute("title", "Zum Sortieren ziehen");
  });

  it("puts the item down where it is when focus leaves", async () => {
    const onrelease = vi.fn();
    render(DragHandle, { props: { ongrab: () => {}, onrelease } });
    const user = userEvent.setup();
    const handle = screen.getByRole("button", { name: "Drag to reorder" });
    handle.focus();
    await user.keyboard(" ");
    await user.tab();
    expect(onrelease).toHaveBeenCalledOnce();
    expect(handle).toHaveAttribute("aria-pressed", "false");
  });

  it("leaves keys with a modifier, and keys before a grab, to the app", async () => {
    const onkeydown = vi.fn();
    const ongrab = vi.fn();
    render(DragHandle, { props: { ongrab, onkeydown } });
    const user = userEvent.setup();
    screen.getByRole("button").focus();
    await user.keyboard("{Control>} {/Control}{Enter}");
    expect(ongrab).not.toHaveBeenCalled();
    expect(onkeydown).toHaveBeenCalled();
  });

  it("only shows on hover of its scope with reveal", () => {
    render(DragHandle, { props: { reveal: true } });
    expect(screen.getByRole("button")).toHaveClass(
      "mica-drag-handle",
      "mica-reveal",
    );
  });
});
