import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import DateField from "../datetime/DateField.svelte";
import TimeField from "../datetime/TimeField.svelte";
import Combobox from "./Combobox.svelte";
import SegmentedControl from "./SegmentedControl.svelte";
import Select from "./Select.svelte";

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

// Each field whose label is hidden by default for now, rendered with props.
const fields = [
  [
    "Select",
    (p: object) => render(Select<string>, { options, label: "", ...p }),
  ],
  [
    "Combobox",
    (p: object) => render(Combobox<string>, { options, label: "", ...p }),
  ],
  [
    "SegmentedControl",
    (p: object) =>
      render(SegmentedControl<string>, { options, label: "", ...p }),
  ],
  ["DateField", (p: object) => render(DateField, { ...p })],
  ["TimeField", (p: object) => render(TimeField, { ...p })],
] as const;

/** The visible label a Field draws above the control, if any. */
const shown = () => document.querySelector(".mica-field .mica-field-label");

describe.each(fields)("%s label", (_, draw) => {
  it("is hidden by default, as in 0.12", () => {
    draw({ label: "Pick" });
    expect(shown()).toBeNull();
  });

  it("shows above with showLabel", () => {
    draw({ label: "Pick", showLabel: true });
    expect(shown()).toHaveTextContent("Pick");
  });

  it("stays hidden with hideLabel, which wins over showLabel", () => {
    draw({ label: "Pick", showLabel: true, hideLabel: true });
    expect(shown()).toBeNull();
  });

  it("shows with hideLabel={false}", () => {
    draw({ label: "Pick", hideLabel: false });
    expect(shown()).toHaveTextContent("Pick");
  });
});

describe("Combobox label", () => {
  it("points at the input when shown", () => {
    render(Combobox<string>, { options, label: "Project", showLabel: true });
    expect(screen.getByLabelText("Project")).toHaveAttribute(
      "role",
      "combobox",
    );
  });
});
