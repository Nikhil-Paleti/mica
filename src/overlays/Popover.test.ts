import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PopoverHarness from "./fixtures/PopoverHarness.svelte";

describe("Popover", () => {
  it("opens from its trigger, keeps typed keys in, and closes on Escape", async () => {
    const onkey = vi.fn();
    render(PopoverHarness, { props: { onkey } });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    const trigger = screen.getByRole("button", { name: "Edit project" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const field = await screen.findByRole("textbox", { name: "Name" });
    onkey.mockClear();
    await user.click(field);
    await user.keyboard("c");
    expect(field).toHaveValue("c");
    expect(onkey).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("open false")).toBeTruthy());
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("closes from inside with close, and on a press outside", async () => {
    render(PopoverHarness);
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("button", { name: "Edit project" }));
    await user.click(await screen.findByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.getByText("open false")).toBeTruthy());
    await user.click(screen.getByRole("button", { name: "Edit project" }));
    await screen.findByRole("button", { name: "Done" });
    await user.pointer({
      keys: "[MouseLeft]",
      target: document.body,
      coords: { clientX: 900, clientY: 700 },
    });
    await waitFor(() => expect(screen.getByText("open false")).toBeTruthy());
  });
});
