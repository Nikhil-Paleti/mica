import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import Dialog from "./Dialog.svelte";

const body = createRawSnippet(() => ({
  render: () => `<input aria-label="Task title" autofocus />`,
}));

describe("Dialog headerless", () => {
  it("is still named by its title but shows no header or close button", async () => {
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
    expect(dialog.querySelector("header")).toHaveClass("mica-visually-hidden");
    expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
    const field = screen.getByRole("textbox", { name: "Task title" });
    await waitFor(() => expect(field).toHaveFocus());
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
    const field = screen.getByRole("textbox", { name: "Task title" });
    await waitFor(() => expect(field).toHaveFocus());
    await userEvent.setup().keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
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

  it("takes the theme of the section it opens from", async () => {
    const section = document.createElement("div");
    section.dataset.theme = "dark";
    const opener = document.createElement("button");
    section.append(opener);
    document.body.append(section);
    opener.focus();
    render(Dialog, { props: { open: true, title: "Jump", headerless: true } });
    expect(screen.getByRole("dialog", { name: "Jump" })).toHaveAttribute(
      "data-theme",
      "dark",
    );
    section.remove();
  });
});
