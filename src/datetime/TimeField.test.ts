import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TimeField from "./TimeField.svelte";

describe("TimeField with a malformed value", () => {
  it.each(["nonsense", "9am", "25:00", "12:75", ":", ""])(
    "shows %j as empty instead of throwing",
    (value) => {
      render(TimeField, { props: { label: "Start", value } });
      const group = screen.getByRole("group", { name: "Start" });
      const parts = within(group).getAllByRole("spinbutton");
      expect(parts).toHaveLength(3);
      expect(parts[0]).toHaveAttribute("aria-valuetext", "Empty");
      expect(parts[1]).toHaveAttribute("aria-valuetext", "Empty");
    },
  );

  it("keeps working: arrows start from 9:00 and typing sets a time", async () => {
    const onchange = vi.fn();
    render(TimeField, { props: { label: "Start", value: "oops", onchange } });
    const user = userEvent.setup();
    const group = screen.getByRole("group", { name: "Start" });
    const [hour, minute] = within(group).getAllByRole("spinbutton");
    minute!.focus();
    await user.keyboard("{ArrowUp}");
    expect(onchange).toHaveBeenLastCalledWith("09:15");
    await user.click(hour!);
    await user.keyboard("8");
    expect(onchange).toHaveBeenLastCalledWith("08:15");
  });

  it("still reads a well-formed value, with or without seconds", () => {
    render(TimeField, { props: { label: "Start", value: "21:30:00" } });
    expect(screen.getByRole("group", { name: "Start" })).toHaveTextContent(
      "9:30 PM",
    );
  });
});

describe("TimeField", () => {
  it("submits its time under name and can be disabled", () => {
    const { container } = render(TimeField, {
      props: { label: "Start", value: "21:30", name: "start", disabled: true },
    });
    const input = container.querySelector<HTMLInputElement>(
      'input[name="start"]',
    );
    expect(input?.value).toMatch(/^21:30/);
    const group = screen.getByRole("group", { name: "Start" });
    for (const part of within(group).getAllByRole("spinbutton"))
      expect(part).toHaveAttribute("aria-disabled", "true");
  });
});

describe("TimeField display", () => {
  it("writes a 12-hour time without a leading zero, like 9:15 AM", () => {
    render(TimeField, { props: { label: "Start", value: "09:15" } });
    const group = screen.getByRole("group", { name: "Start" });
    expect(group.textContent?.replace(/\s/g, "")).toBe("9:15AM");
    expect(group).not.toHaveAttribute("data-empty");
  });

  it("keeps two digits on a 24-hour clock", () => {
    render(TimeField, {
      props: { label: "Start", value: "09:15", hourCycle: 24 },
    });
    const group = screen.getByRole("group", { name: "Start" });
    expect(group.textContent?.replace(/\s/g, "")).toBe("09:15");
  });

  it("marks an empty field so its AM/PM hides until focused", async () => {
    render(TimeField, { props: { label: "End" } });
    const group = screen.getByRole("group", { name: "End" });
    expect(group).toHaveAttribute("data-empty");
    const [hour] = within(group).getAllByRole("spinbutton");
    await userEvent.setup().click(hour!);
    await userEvent.keyboard("9");
    expect(group).not.toHaveAttribute("data-empty");
  });
});

describe("TimeField's clock icon", () => {
  it("puts focus in the hour, or leaves it on the part that has it", async () => {
    const onmousedown = vi.fn();
    const { container } = render(TimeField, {
      props: { label: "Start", value: "21:30", onmousedown },
    });
    const user = userEvent.setup();
    const icon = container.querySelector(".mica-field-lead svg")!;
    const [hour, minute] = screen.getAllByRole("spinbutton");
    await user.click(icon);
    expect(hour).toHaveFocus();
    minute!.focus();
    await user.click(icon);
    expect(minute).toHaveFocus();
    // An app's own handler still runs.
    expect(onmousedown).toHaveBeenCalledTimes(2);
  });

  it("does nothing while disabled", async () => {
    const { container } = render(TimeField, {
      props: { label: "Start", value: "21:30", disabled: true },
    });
    await userEvent.setup().click(container.querySelector(".mica-field-lead")!);
    expect(document.body).toHaveFocus();
  });
});
