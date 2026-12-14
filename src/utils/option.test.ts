import { render, screen } from "@testing-library/svelte";
import { describe, expect, expectTypeOf, it } from "vitest";
import type {
  ComboboxOption,
  Option,
  RadioOption,
  Segment,
  SelectOption,
  Tab,
  TabItem,
  ToggleItem,
} from "../index";
import AccordionHarness from "../layout/fixtures/AccordionHarness.svelte";
import RadioGroup from "../inputs/RadioGroup.svelte";
import Select from "../inputs/Select.svelte";
import ToggleGroup from "../inputs/ToggleGroup.svelte";

describe("Option", () => {
  it("keeps the 0.12 option types as aliases of it", () => {
    expectTypeOf<SelectOption<number>>().toEqualTypeOf<Option<number>>();
    expectTypeOf<Segment<"a" | "b">>().toEqualTypeOf<Option<"a" | "b">>();
    expectTypeOf<RadioOption>().toEqualTypeOf<Option<string>>();
    expectTypeOf<ToggleItem>().toEqualTypeOf<Option<string>>();
    // The ones with a field of their own extend it.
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
  it("reads label, and the older title until 0.14", () => {
    render(AccordionHarness);
    expect(screen.getByRole("button", { name: "Sync" })).toBeTruthy();
    // Export is given as { title: "Export" } in the harness.
    expect(screen.getByRole("button", { name: "Export" })).toBeTruthy();
  });
});
