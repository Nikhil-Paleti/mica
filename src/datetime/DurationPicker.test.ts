import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DurationHarness from "./fixtures/DurationHarness.svelte";

describe("DurationPicker", () => {
  it("is one named group of presets and a typed field", () => {
    render(DurationHarness, { props: { value: 60 } });
    const group = screen.getByRole("group", { name: "Estimate" });
    const presets = [...group.querySelectorAll("button")].map((b) =>
      b.textContent?.trim(),
    );
    expect(presets).toEqual(["15m", "30m", "1h", "2h", "4h", "1d"]);
    expect(screen.getByRole("radio", { name: "1h" })).toBeChecked();
    expect(screen.getByRole("textbox", { name: "Other length" })).toHaveValue(
      "1h",
    );
  });

  it("sets minutes from a preset and from typed text", async () => {
    const onchange = vi.fn();
    render(DurationHarness, { props: { onchange } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: "30m" }));
    expect(screen.getByTestId("echo")).toHaveTextContent("30");
    const field = screen.getByRole("textbox");
    expect(field).toHaveValue("30m");
    await user.clear(field);
    await user.type(field, "1.5h{Enter}");
    expect(screen.getByTestId("echo")).toHaveTextContent("90");
    expect(field).toHaveValue("1h 30m");
    await user.clear(field);
    await user.type(field, "1d 2h");
    await user.tab();
    expect(screen.getByTestId("echo")).toHaveTextContent("600");
    expect(onchange.mock.calls.map(([v]) => v)).toEqual([30, 90, 600]);
  });

  it("says when it can't read the text and keeps the old value", async () => {
    render(DurationHarness, { props: { value: 45 } });
    const user = userEvent.setup();
    const field = screen.getByRole("textbox");
    await user.clear(field);
    await user.type(field, "soon{Enter}");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByRole("group", { name: "Estimate" }),
    ).toHaveAccessibleDescription(/Couldn't read that/);
    expect(screen.getByTestId("echo")).toHaveTextContent("45");
    await user.clear(field);
    await user.tab();
    expect(screen.getByTestId("echo")).toHaveTextContent("none");
  });

  it("follows the value when the app changes it, and can drop days", async () => {
    render(DurationHarness, { props: { value: 30, dayMinutes: 0 } });
    expect(screen.queryByRole("radio", { name: "1d" })).toBeNull();
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Set 75" }));
    expect(screen.getByRole("textbox")).toHaveValue("1h 15m");
    expect(screen.queryByRole("radio", { checked: true })).toBeNull();
  });

  it("counts a day as dayMinutes, in the preset and in what is typed", async () => {
    render(DurationHarness, { props: { value: 30, dayMinutes: 1440 } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("radio", { name: "1d" }));
    expect(screen.getByTestId("echo")).toHaveTextContent("1440");
    const field = screen.getByRole("textbox");
    await user.clear(field);
    await user.type(field, "1d 2h{Enter}");
    expect(screen.getByTestId("echo")).toHaveTextContent("1560");
  });

  it("sits beside its label in a row, as a Field does", () => {
    render(DurationHarness, { props: { inline: true, labelWidth: "96px" } });
    const group = screen.getByRole("group", { name: "Estimate" });
    expect(group).toHaveClass("inline");
    expect(group.style.getPropertyValue("--label-width")).toBe("96px");
  });
});
