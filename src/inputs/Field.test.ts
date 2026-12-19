import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import FieldHarness from "./fixtures/FieldHarness.svelte";

const labelFor = (control: HTMLElement) =>
  document.querySelector<HTMLLabelElement>(`label[for="${control.id}"]`);

describe("visible labels", () => {
  it("shows a Select's label above it, pointing at the trigger", () => {
    render(FieldHarness);
    const trigger = screen.getByRole("combobox", { name: "Status: Todo" });
    expect(labelFor(trigger)).toHaveTextContent("Status");
  });

  it("keeps the label hidden unless asked", () => {
    render(FieldHarness);
    const trigger = screen.getByRole("combobox", { name: "Quiet" });
    expect(labelFor(trigger)).toBeNull();
    expect(trigger.closest(".mica-field")).toBeNull();
  });

  it("opens the Select from its label, like a native one", async () => {
    render(FieldHarness);
    await userEvent.setup().click(screen.getByText("Status"));
    expect(await screen.findByRole("listbox")).toBeTruthy();
  });

  it("shows a DateField's label", () => {
    render(FieldHarness);
    const trigger = screen.getByRole("button", { name: "Due date" });
    expect(labelFor(trigger)).toHaveTextContent("Due date");
  });

  it("names a SegmentedControl by its visible label", () => {
    render(FieldHarness);
    const group = screen.getByRole("radiogroup", { name: "View" });
    expect(group).toHaveAttribute("aria-labelledby");
    expect(group).not.toHaveAttribute("aria-label");
  });

  it("groups toggle buttons under one label with help", () => {
    render(FieldHarness);
    const group = screen.getByRole("group", { name: "Repeat on" });
    expect(group).toHaveAccessibleDescription("Pick the days");
    expect(group.querySelectorAll("button")).toHaveLength(2);
  });

  it("puts an error in place of the help", () => {
    render(FieldHarness, { props: { error: "Pick at least one day" } });
    const group = screen.getByRole("group", { name: "Repeat on" });
    expect(group).toHaveAccessibleDescription("Pick at least one day");
    expect(group).toHaveClass("invalid");
  });

  it("lays a field out inline with a required mark", () => {
    render(FieldHarness);
    const input = screen.getByRole("textbox", { name: "Estimate" });
    const field = input.closest(".mica-field")!;
    expect(field).toHaveClass("inline");
    expect(field.querySelector(".mica-field-required")).toBeTruthy();
  });

  it("sets the inline label column's width", () => {
    render(FieldHarness);
    const field = screen
      .getByRole("textbox", { name: "Estimate" })
      .closest<HTMLElement>(".mica-field")!;
    expect(field.style.getPropertyValue("--label-width")).toBe("96px");
  });

  it("centers an inline label on its control, with or without labelWidth", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "Field.svelte"), "utf8");
    const inline = source.match(/\n\s*\.inline \{([^}]*)\}/)![1]!;
    expect(inline).toContain("align-items: center;");
  });
});
