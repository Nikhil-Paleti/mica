import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CommandPalette from "./CommandPalette.svelte";
import PaletteHarness from "./fixtures/PaletteHarness.svelte";
import { createRawSnippet } from "svelte";
import type { Command } from "./CommandPalette.svelte";

const footerSnippet = createRawSnippet(
  (command: () => Command | undefined) => ({
    render: () => `<span>On: ${command()?.label ?? ""}</span>`,
  }),
);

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
        detail: "ENG-41",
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
    const captions = [
      ...document.querySelectorAll(".mica-command-palette-caption"),
    ].map((c) => c.textContent?.trim());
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
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(ran).toHaveBeenCalledWith("new"));
  });

  it("says when nothing matches", async () => {
    const { list } = commands();
    render(CommandPalette, { props: { open: true, commands: list } });
    await userEvent.setup().keyboard("zzzz");
    expect(screen.getByText("No results")).toBeTruthy();
  });

  it("exposes the highlighted command", async () => {
    const { list } = commands();
    render(PaletteHarness, { props: { commands: list } });
    const out = screen.getByTestId("highlighted");
    expect(out).toHaveTextContent("new");
    await userEvent.setup().keyboard("{ArrowDown}");
    expect(out).toHaveTextContent("theme");
  });

  it("runs a command's modifier actions with Ctrl, Alt or Shift and Enter", async () => {
    const { list, ran } = commands();
    const task = list.find((c) => c.id === "w41")!;
    Object.assign(task, {
      enterLabel: "Open",
      actions: [
        { modifier: "mod", label: "Open in panel", run: () => ran("panel") },
        { modifier: "alt", label: "Copy link", run: () => ran("copy") },
      ],
    });
    render(PaletteHarness, { props: { commands: list } });
    const user = userEvent.setup();
    await user.keyboard("opaque");
    const footer = document.querySelector(".mica-command-palette-footer")!;
    expect(footer).toHaveTextContent("Open");
    expect(footer).toHaveTextContent("Open in panel");
    expect(footer).toHaveTextContent("Copy link");
    // jsdom is not an Apple device, so mod is Ctrl.
    await user.keyboard("{Control>}{Enter}{/Control}");
    await waitFor(() => expect(ran).toHaveBeenCalledWith("panel"));
    expect(ran).not.toHaveBeenCalledWith("w41");
  });

  it("shows a row's hint and runs its Shift-Enter action", async () => {
    const { list, ran } = commands();
    const task = list.find((c) => c.id === "w41")!;
    Object.assign(task, {
      hint: "Active",
      enterLabel: "Open",
      actions: [
        { modifier: "shift", label: "Archive", run: () => ran("archive") },
      ],
    });
    render(PaletteHarness, { props: { commands: list } });
    const user = userEvent.setup();
    await user.keyboard("opaque");
    const option = screen.getByRole("option", { name: /Opaque panel/ });
    expect(
      option.querySelector(".mica-command-palette-row-hint"),
    ).toHaveTextContent("Active");
    const footer = document.querySelector(".mica-command-palette-footer")!;
    expect(footer).toHaveTextContent("⇧");
    expect(footer).toHaveTextContent("Archive");
    await user.keyboard("{Shift>}{Enter}{/Shift}");
    await waitFor(() => expect(ran).toHaveBeenCalledWith("archive"));
    expect(ran).not.toHaveBeenCalledWith("w41");
  });

  it("does nothing on a modifier the command has no action for", async () => {
    const { list, ran } = commands();
    render(PaletteHarness, { props: { commands: list } });
    const user = userEvent.setup();
    await user.keyboard("{Alt>}{Enter}{/Alt}");
    expect(screen.getByRole("dialog")).toBeTruthy();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(ran).toHaveBeenCalledWith("new"));
  });

  it("draws a footer of the app's own", () => {
    const { list } = commands();
    render(PaletteHarness, { props: { commands: list, ownFooter: true } });
    expect(
      document.querySelector(".mica-command-palette-footer"),
    ).toHaveTextContent("On: New task");
  });
});

describe("CommandPalette rows", () => {
  it("keeps the detail whole and cuts the label first", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "CommandPalette.svelte"), "utf8");
    const rule = (name: string) =>
      source.match(
        new RegExp(`\\.mica-command-palette-${name} \\{([^}]*)\\}`),
      )![1]!;
    expect(rule("detail")).toContain("flex: none;");
    expect(rule("detail")).toContain("max-width: 50%;");
    expect(rule("title")).toContain("text-overflow: ellipsis;");
  });
});
