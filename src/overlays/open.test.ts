import { fireEvent, render, screen, waitFor } from "@testing-library/svelte";
import { describe, expect, it, vi } from "vitest";
import OpenHarness from "./fixtures/OpenHarness.svelte";

const state = () => screen.getByTestId("state").textContent;

// Every overlay-like control, with what shows while it is open.
const kinds = [
  ["Menu", () => screen.queryByRole("menu")],
  ["Select", () => screen.queryByRole("listbox")],
  ["Combobox", () => screen.queryByRole("listbox")],
  ["DateField", () => screen.queryByRole("grid")],
  ["Popover", () => screen.queryByRole("dialog")],
  ["Tooltip", () => screen.queryByRole("tooltip")],
  ["Dialog", () => screen.queryByRole("dialog")],
  ["Sheet", () => screen.queryByRole("dialog")],
] as const;

describe.each(kinds)("%s open", (kind, layer) => {
  it("opens and closes from the app through bind:open", async () => {
    const onopenchange = vi.fn();
    render(OpenHarness, { kind, onopenchange });
    expect(layer()).toBeNull();
    await fireEvent.click(screen.getByTestId("app-open"));
    await waitFor(() => expect(layer()).not.toBeNull());
    expect(onopenchange).toHaveBeenLastCalledWith(true);
    await fireEvent.click(screen.getByTestId("app-close"));
    await waitFor(() => expect(layer()).toBeNull());
    expect(onopenchange).toHaveBeenLastCalledWith(false);
    expect(onopenchange).toHaveBeenCalledTimes(2);
  });

  it("reports a close by Escape through bind:open and onopenchange", async () => {
    const onopenchange = vi.fn();
    render(OpenHarness, { kind, onopenchange });
    await fireEvent.click(screen.getByTestId("app-open"));
    await waitFor(() => expect(layer()).not.toBeNull());
    expect(state()).toBe("open");
    // Escape where focus is, or on the layer when focus stayed outside it.
    const focused = document.activeElement as HTMLElement;
    const shown = layer() as HTMLElement;
    const target =
      shown.contains(focused) || kind === "Select" ? focused : shown;
    await fireEvent.keyDown(target, { key: "Escape" });
    await waitFor(() => expect(state()).toBe("closed"));
    expect(onopenchange).toHaveBeenLastCalledWith(false);
  });
});
