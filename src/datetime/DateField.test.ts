import { render, screen, within, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DateHarness from "./fixtures/DateHarness.svelte";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 7, 10));
});
afterEach(() => vi.useRealTimers());

describe("DateField", () => {
  it("shows the date in words and opens a calendar on today's month", async () => {
    render(DateHarness, { props: { date: "2026-12-08" } });
    const trigger = screen.getByRole("button", {
      name: "Due date: Tue, Dec 8",
    });
    await userEvent.setup().click(trigger);
    expect(screen.getByRole("dialog", { name: "Due date" })).toBeTruthy();
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeTruthy();
    const chosen = screen.getByRole("button", {
      name: "Tuesday, December 8, 2026",
    });
    await waitFor(() => expect(chosen).toHaveFocus());
  });

  it("opens without scrolling the page to the calendar", async () => {
    render(DateHarness);
    const focus = vi.spyOn(HTMLElement.prototype, "focus");
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Due date" }));
    const today = screen.getByRole("button", {
      name: "Monday, December 7, 2026",
    });
    await waitFor(() => expect(today).toHaveFocus());
    const call = focus.mock.contexts.indexOf(today);
    expect(focus.mock.calls[call]).toEqual([{ preventScroll: true }]);
    focus.mockRestore();
  });

  it("moves by day and week with arrows and picks with Enter", async () => {
    render(DateHarness);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Due date" }));
    const today = screen.getByRole("button", {
      name: "Monday, December 7, 2026",
    });
    await waitFor(() => expect(today).toHaveFocus());
    await user.keyboard("{ArrowRight}{ArrowDown}{Enter}");
    expect(screen.getByText(/date 2026-12-15/)).toBeTruthy();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    const trigger = screen.getByRole("button", { name: /Due date/ });
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("offers shortcuts and Clear", async () => {
    render(DateHarness, { props: { date: "2026-12-20" } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /Due date/ }));
    await user.click(screen.getByRole("button", { name: "Tomorrow" }));
    expect(screen.getByText(/date 2026-12-08/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Due date/ }));
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText(/date none/)).toBeTruthy();
  });

  it("pages months", async () => {
    render(DateHarness);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Due date" }));
    const today = screen.getByRole("button", {
      name: "Monday, December 7, 2026",
    });
    await waitFor(() => expect(today).toHaveFocus());
    await user.keyboard("{PageDown}");
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid", { name: "December 2026" })).toBeTruthy();
  });
});

describe("TimeField", () => {
  it("is a named group of hour, minute and AM/PM spinbuttons that take typing", async () => {
    render(DateHarness);
    const user = userEvent.setup();
    const group = screen.getByRole("group", { name: "Start" });
    const parts = within(group).getAllByRole("spinbutton");
    expect(parts).toHaveLength(3);
    await user.click(parts[0]!);
    await user.keyboard("9");
    await user.keyboard("30");
    await user.keyboard("p");
    expect(screen.getByText(/time 21:30/)).toBeTruthy();
    expect(group).toHaveTextContent("9:30 PM");
  });

  it("steps the minutes by step with the arrows, and keeps keys from the app", async () => {
    const onkey = vi.fn();
    document.addEventListener("keydown", onkey);
    render(DateHarness, { props: { time: "09:00" } });
    const user = userEvent.setup();
    const group = screen.getByRole("group", { name: "Start" });
    const minute = within(group).getAllByRole("spinbutton")[1]!;
    minute.focus();
    await user.keyboard("{ArrowUp}");
    expect(screen.getByText(/time 09:15/)).toBeTruthy();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(screen.getByText(/time 08:45/)).toBeTruthy();
    expect(onkey).not.toHaveBeenCalled();
    document.removeEventListener("keydown", onkey);
  });
});
