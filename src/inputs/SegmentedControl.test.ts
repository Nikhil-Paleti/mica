import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SegmentedControl from "./SegmentedControl.svelte";

const options = [
  { value: "work", label: "Work", hint: "1" },
  { value: "personal", label: "Personal", hint: "2" },
  { value: "archive", label: "Archive", disabled: true },
  { value: "all", label: "All", hint: "3" },
];

describe("SegmentedControl", () => {
  it("is a radiogroup with the chosen segment checked and tabbable", () => {
    render(SegmentedControl, {
      props: { options, value: "personal", label: "Space" },
    });
    expect(screen.getByRole("radiogroup", { name: "Space" })).toBeTruthy();
    const personal = screen.getByRole("radio", { name: /Personal/ });
    expect(personal).toHaveAttribute("aria-checked", "true");
    expect(personal).toHaveAttribute("tabindex", "0");
    expect(screen.getByRole("radio", { name: /Work/ })).toHaveAttribute(
      "tabindex",
      "-1",
    );
  });

  it("picks on click and with arrows, skipping disabled, wrapping", async () => {
    const onchange = vi.fn();
    render(SegmentedControl, {
      props: { options, value: "work", label: "Space", onchange },
    });
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: /Personal/ }));
    expect(onchange).toHaveBeenLastCalledWith("personal");
    await user.keyboard("{ArrowRight}");
    expect(onchange).toHaveBeenLastCalledWith("all");
    expect(screen.getByRole("radio", { name: /All/ })).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(onchange).toHaveBeenLastCalledWith("work");
    await user.keyboard("{End}");
    expect(onchange).toHaveBeenLastCalledWith("all");
  });

  it("names icon-only segments by their label", () => {
    render(SegmentedControl, {
      props: { options, value: "all", label: "Space", iconOnly: true },
    });
    expect(screen.getByRole("radio", { name: "All" })).toBeTruthy();
  });

  it("shows a hint in a tooltip on focus, never on the segment", async () => {
    render(SegmentedControl, {
      props: { options, value: "work", label: "Space" },
    });
    const work = screen.getByRole("radio", { name: "Work" });
    expect(work.querySelector(".mica-kbd")).toBeNull();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.tab();
    expect(work).toHaveFocus();
    const tip = await screen.findByRole("tooltip");
    expect(tip.querySelector(".mica-kbd-cap")).toHaveTextContent("1");
    expect(work).toHaveAttribute("tabindex", "0");
    expect(work).toHaveAttribute("data-state", "checked");
  });
});
