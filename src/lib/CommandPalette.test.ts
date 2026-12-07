import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CommandPalette from "./CommandPalette.svelte";

function commands() {
  const ran = vi.fn();
  return {
    ran,
    list: [
      {
        id: "new",
        label: "New task",
        group: "Actions",
        keys: ["C"],
        run: () => ran("new"),
      },
      {
        id: "theme",
        label: "Switch theme",
        group: "Actions",
        run: () => ran("theme"),
      },
      {
        id: "habits",
        label: "Go to Habits",
        group: "Go to",
        keywords: "routine",
        run: () => ran("habits"),
      },
      {
        id: "w41",
        label: "Opaque panel",
        detail: "WRK-41",
        group: "Tasks",
        run: () => ran("w41"),
      },
    ],
  };
}

describe("CommandPalette", () => {
  it("lists every command by group with its shortcut", () => {
    const { list } = commands();
    render(CommandPalette, {
      props: { open: true, commands: list, groups: ["Go to"] },
    });
    expect(
      screen.getByRole("dialog", { name: "Command palette" }),
    ).toBeTruthy();
    const captions = [...document.querySelectorAll(".caption")].map((c) =>
      c.textContent?.trim(),
    );
    expect(captions).toEqual(["Go to", "Actions", "Tasks"]);
    expect(screen.getByRole("option", { name: /New task/ })).toHaveTextContent(
      "C",
    );
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("filters, moves with arrows and runs with Enter, closing first", async () => {
    const { list, ran } = commands();
    render(CommandPalette, { props: { open: true, commands: list } });
    const user = userEvent.setup();
    await user.keyboard("routine");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.clear(screen.getByRole("combobox"));
    await user.keyboard("ta");
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveTextContent("New task");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowDown}");
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    await user.keyboard("{ArrowUp}{Enter}");
    expect(screen.queryByRole("dialog")).toBeNull();
    await waitFor(() => expect(ran).toHaveBeenCalledWith("new"));
  });

  it("says when nothing matches", async () => {
    const { list } = commands();
    render(CommandPalette, { props: { open: true, commands: list } });
    await userEvent.setup().keyboard("zzzz");
    expect(screen.getByText("No results")).toBeTruthy();
  });
});
