// Inputs and overlays in another language: `labels` replaces their own words
// and `locale` the way they write numbers. English stays the default, which
// each component's own tests check.
import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import { afterEach, describe, expect, it } from "vitest";
import Toaster from "../feedback/Toaster.svelte";
import { dismiss, toast, toasts } from "../feedback/toast.svelte";
import Dialog from "../overlays/Dialog.svelte";
import MenuHarness from "../overlays/fixtures/MenuHarness.svelte";
import PaletteHarness from "../overlays/fixtures/PaletteHarness.svelte";
import Combobox from "./Combobox.svelte";
import Select from "./Select.svelte";
import Slider from "./Slider.svelte";
import TagField from "./TagField.svelte";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const user = () => userEvent.setup({ pointerEventsCheck: 0 });

afterEach(() => {
  for (const t of [...toasts]) dismiss(t.id);
});

describe("labels and locale", () => {
  it("Select says its own empty text", async () => {
    render(Select<string>, {
      options,
      label: "Status",
      searchable: true,
      labels: { empty: "Keine Treffer" },
    });
    const u = user();
    await u.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveFocus());
    await u.keyboard("zzz");
    expect(screen.getByText("Keine Treffer")).toBeInTheDocument();
  });

  it("Combobox takes labels over the old props, which still work", async () => {
    const { unmount } = render(Combobox<string>, {
      options,
      label: "Projekt",
      emptyText: "Old words",
      labels: { empty: "Keine Treffer" },
    });
    const u = user();
    await u.click(screen.getByRole("combobox"));
    await u.keyboard("zzz");
    expect(screen.getByText("Keine Treffer")).toBeInTheDocument();
    unmount();

    render(Combobox<string>, {
      options,
      label: "Projekt",
      oncreate: () => {},
      labels: { create: (text: string) => `„${text}“ anlegen` },
    });
    await u.click(screen.getByRole("combobox"));
    await u.keyboard("Gamma");
    expect(
      screen.getByRole("option", { name: "„Gamma“ anlegen" }),
    ).toBeInTheDocument();
  });

  it("TagField says what changed and names remove buttons in its words", async () => {
    render(TagField, {
      label: "Begriffe",
      values: ["rover"],
      labels: {
        added: (values: string[]) => `${values.join(", ")} hinzugefügt`,
        removed: (value: string) => `${value} entfernt`,
        remove: (value: string) => `${value} entfernen`,
      },
    });
    const u = user();
    await u.type(screen.getByRole("textbox"), "lidar{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("lidar hinzugefügt");
    await u.click(screen.getByRole("button", { name: "rover entfernen" }));
    expect(screen.getByRole("status")).toHaveTextContent("rover entfernt");
  });

  it("Slider names a range's thumbs and says numbers in the locale", () => {
    render(Slider, {
      value: [1200, 3400.5],
      min: 0,
      max: 5000,
      step: 0.5,
      label: "Preis",
      locale: "de",
      labels: {
        minimum: (label: string) => `${label} von`,
        maximum: (label: string) => `${label} bis`,
      },
    });
    expect(screen.getByRole("slider", { name: "Preis von" })).toHaveAttribute(
      "aria-valuetext",
      "1.200",
    );
    expect(screen.getByRole("slider", { name: "Preis bis" })).toHaveAttribute(
      "aria-valuetext",
      "3.400,5",
    );
  });

  it("Toaster names its region and close buttons in its words", () => {
    render(Toaster, {
      labels: { region: "Mitteilungen", dismiss: "Schließen" },
    });
    flushSync(() => toast("Gespeichert"));
    expect(screen.getByRole("region", { name: "Mitteilungen" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Schließen" })).toBeTruthy();
  });

  it("Dialog names its close button in its words", async () => {
    render(Dialog, {
      open: true,
      title: "Löschen",
      labels: { close: "Schließen" },
    });
    expect(
      await screen.findByRole("button", { name: "Schließen" }),
    ).toBeInTheDocument();
  });

  it("CommandPalette shows its hints and empty text in its words", async () => {
    render(PaletteHarness, {
      commands: [{ id: "new", label: "Neue Aufgabe", run: () => {} }],
      labels: { run: "Ausführen", close: "Schließen", empty: "Nichts" },
    });
    expect(await screen.findByText("Ausführen")).toBeInTheDocument();
    expect(screen.getByText("Schließen")).toBeInTheDocument();
    await user().keyboard("zzz");
    expect(await screen.findByText("Nichts")).toBeInTheDocument();
  });

  it("Menu says a key sequence in its words", async () => {
    render(MenuHarness, {
      items: [{ label: "Neu", keys: [["N"], ["P"]], onselect: () => {} }],
      labels: {
        sequence: (steps: string[]) => `Kürzel: ${steps.join(" dann ")}`,
      },
    });
    await user().click(screen.getByRole("button", { name: "Actions" }));
    expect(await screen.findByRole("menuitem")).toHaveAttribute(
      "aria-description",
      "Kürzel: N dann P",
    );
  });
});
