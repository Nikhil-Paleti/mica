import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import RadioGroup from "./RadioGroup.svelte";
import TagField from "./TagField.svelte";
import TextField from "./TextField.svelte";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

// TextField, TagField and RadioGroup draw their label, help, error and
// required mark through Field, so they look and read the same.
const fields = [
  [
    "TextField",
    (p: object) => render(TextField, { label: "Name", ...p }),
    () => screen.getByRole("textbox", { name: "Name" }),
  ],
  [
    "TagField",
    (p: object) => render(TagField, { label: "Name", ...p }),
    () => screen.getByRole("textbox", { name: "Name" }),
  ],
  [
    "RadioGroup",
    (p: object) => render(RadioGroup, { label: "Name", options, ...p }),
    () => screen.getByRole("radiogroup", { name: "Name" }),
  ],
] as const;

describe.each(fields)("%s through Field", (_, draw, control) => {
  it("draws Field's label and help", () => {
    draw({ description: "Some help" });
    const field = control().closest(".mica-field")!;
    expect(field.querySelector(".mica-field-label")).toHaveTextContent("Name");
    expect(field.querySelector(".mica-field-note")).toHaveTextContent(
      "Some help",
    );
    expect(control()).toHaveAccessibleDescription("Some help");
  });

  it("puts an error in place of the help and marks the control invalid", () => {
    draw({ description: "Some help", error: "Not that" });
    const field = control().closest(".mica-field")!;
    expect(field).toHaveClass("invalid");
    expect(field.querySelector(".mica-field-note.error")).toHaveTextContent(
      "Not that",
    );
    expect(control()).toHaveAccessibleDescription("Not that");
    expect(control()).toHaveAttribute("aria-invalid", "true");
  });

  it("keeps the label for screen readers when hidden", () => {
    draw({ hideLabel: true });
    const label = control()
      .closest(".mica-field")!
      .querySelector(".mica-field-label");
    expect(label).toHaveClass("mica-visually-hidden");
  });
});

describe("required mark", () => {
  it("shows on a required TextField and RadioGroup", () => {
    render(TextField, { label: "Title", required: true });
    render(RadioGroup, { label: "Plan", options, required: true });
    for (const control of [
      screen.getByRole("textbox", { name: "Title" }),
      screen.getByRole("radiogroup", { name: "Plan" }),
    ]) {
      const mark = control
        .closest(".mica-field")!
        .querySelector(".mica-field-required");
      expect(mark).toHaveTextContent("*");
      expect(mark).toHaveAttribute("aria-hidden", "true");
    }
  });
});

describe("label inside a field", () => {
  it("gives an empty field a blank placeholder, so the label can rest in its place", async () => {
    const { rerender } = render(TagField, { label: "Name" });
    const input = () => screen.getByRole("textbox", { name: "Name" });
    expect(input()).toHaveAttribute("placeholder", " ");
    await rerender({ label: "Name", values: ["one"] });
    expect(input()).not.toHaveAttribute("placeholder");
    await rerender({ label: "Name", placeholder: "One value" });
    expect(input()).toHaveAttribute("placeholder", "One value");
  });
});
