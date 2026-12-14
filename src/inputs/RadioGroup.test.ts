import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import RadioHarness from "./fixtures/RadioHarness.svelte";

describe("RadioGroup", () => {
  it("is a named group of labelled, described radios", () => {
    render(RadioHarness);
    const group = screen.getByRole("radiogroup", { name: "Plan" });
    const radios = within(group).getAllByRole("radio");
    expect(radios).toHaveLength(4);
    const free = screen.getByRole("radio", { name: "Free" });
    expect(free).toHaveAccessibleDescription("One space");
    expect(free).toHaveAttribute("aria-checked", "false");
  });

  it("chooses on click of the label, and arrows move and choose, skipping disabled", async () => {
    const onkey = vi.fn();
    render(RadioHarness, { props: { onkey } });
    const user = userEvent.setup();
    await user.click(screen.getByText("Pro"));
    expect(screen.getByText("value pro")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Pro" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    screen.getByRole("radio", { name: "Pro" }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: "Org" })).toHaveFocus();
    expect(screen.getByText("value org")).toBeTruthy();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByText("value free")).toBeTruthy();
    expect(onkey).not.toHaveBeenCalled();
  });
});

describe("RadioGroup ids", () => {
  it("names radios whose values hold spaces and symbols", async () => {
    const { default: RadioGroup } = await import("./RadioGroup.svelte");
    render(RadioGroup, {
      props: {
        label: "Size",
        options: [
          { value: "a b", label: "Small", description: "Fits one" },
          { value: 'c"#d', label: "Large", description: "Fits many" },
        ],
      },
    });
    const small = screen.getByRole("radio", { name: "Small" });
    expect(small).toHaveAccessibleDescription("Fits one");
    const large = screen.getByRole("radio", { name: "Large" });
    expect(large).toHaveAccessibleDescription("Fits many");
    for (const radio of [small, large])
      expect(radio.getAttribute("aria-labelledby")).not.toMatch(/[\s"#]/);
  });
});
