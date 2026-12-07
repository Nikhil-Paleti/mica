import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet, flushSync } from "svelte";
import { describe, expect, it } from "vitest";
import Dialog from "./Dialog.svelte";

const body = createRawSnippet(() => ({
  render: () => `<input aria-label="Task title" autofocus />`,
}));

describe("Dialog headerless", () => {
  it("is still named by its title but shows no header or close button", () => {
    render(Dialog, {
      props: {
        open: true,
        title: "New task",
        headerless: true,
        children: body,
      },
    });
    const dialog = screen.getByRole("dialog", { name: "New task" });
    expect(dialog).toHaveClass("headerless", "top");
    expect(dialog.querySelector("header")).toHaveClass("sr");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    expect(screen.getByRole("textbox", { name: "Task title" })).toHaveFocus();
  });

  it("closes on Escape like any dialog", async () => {
    render(Dialog, {
      props: {
        open: true,
        title: "New task",
        headerless: true,
        children: body,
      },
    });
    await userEvent.setup().keyboard("{Escape}");
    flushSync();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("can sit centered with a glass surface", () => {
    render(Dialog, {
      props: {
        open: true,
        title: "Jump",
        headerless: true,
        placement: "center",
        glass: true,
      },
    });
    expect(screen.getByRole("dialog", { name: "Jump" })).toHaveClass(
      "center",
      "glass",
    );
  });
});
