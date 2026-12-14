import { render, screen } from "@testing-library/svelte";
import { describe, expect, expectTypeOf, it } from "vitest";
import type { ComboboxOption, Option, Tab, TabItem } from "../index";
import AccordionHarness from "../layout/fixtures/AccordionHarness.svelte";
import RadioGroup from "../inputs/RadioGroup.svelte";
import Select from "../inputs/Select.svelte";
import ToggleGroup from "../inputs/ToggleGroup.svelte";

describe("Option", () => {
  it("is extended by the option types with a field of their own", () => {
    expectTypeOf<ComboboxOption<string>>().toMatchTypeOf<Option<string>>();
    expectTypeOf<TabItem>().toMatchTypeOf<Option<string>>();
    expectTypeOf<Tab<number>>().toMatchTypeOf<Option<number>>();
  });

  it("is what the choice controls take", () => {
    const options: Option[] = [
      { value: "a", label: "Alpha", description: "First" },
      { value: "b", label: "Beta", icon: "star", disabled: true },
    ];
    render(RadioGroup, { options, label: "Radio" });
    expect(screen.getByRole("radio", { name: /Alpha/ })).toBeTruthy();
    expect(screen.getByText("First")).toBeTruthy();
    const toggles = render(ToggleGroup, {
      items: options,
      label: "Toggles",
      value: "a",
    });
    expect(
      toggles.container.querySelector('[data-value="b"]:not(.dot)'),
    ).toBeDisabled();
    render(Select<string>, { options, label: "Select", value: "a" });
    expect(screen.getByRole("combobox", { name: /Select/ })).toBeTruthy();
  });
});

describe("Accordion item label", () => {
  it("reads label", () => {
    render(AccordionHarness);
    expect(screen.getByRole("button", { name: "Sync" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Export" })).toBeTruthy();
  });
});
