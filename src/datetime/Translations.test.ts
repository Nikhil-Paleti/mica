// Dates, times and calendars in another language: `labels` replaces their
// own words and `locale` their names, numbers and clock. English stays the
// default, which each component's own tests check.
import { render, screen, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { formatDuration, parseDuration } from "../utils/duration";
import { formatRelative } from "../utils/relative";
import { formatTime } from "../utils/dates";
import DateField from "./DateField.svelte";
import DayStrip from "./DayStrip.svelte";
import DurationPicker from "./DurationPicker.svelte";
import HistoryStrip from "./HistoryStrip.svelte";
import MonthGrid from "./MonthGrid.svelte";
import RelativeTime from "./RelativeTime.svelte";
import TimeField from "./TimeField.svelte";
import YearGrid from "./YearGrid.svelte";

const now = new Date(2026, 11, 12, 10, 40);
const months =
  /Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember/;

describe("labels and locale", () => {
  it("DateField shows its shortcuts and month names in the language", async () => {
    render(DateField, {
      label: "Fällig",
      value: "2026-12-07",
      locale: "de",
      labels: {
        today: "Heute",
        tomorrow: "Morgen",
        nextWeek: "Nächste Woche",
        clear: "Entfernen",
        previousMonth: "Voriger Monat",
        nextMonth: "Nächster Monat",
      },
    });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(screen.getByRole("button", { name: /Fällig/ }));
    for (const name of ["Heute", "Morgen", "Nächste Woche", "Entfernen"])
      expect(await screen.findByRole("button", { name })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Voriger Monat" })).toBeTruthy();
    expect(screen.getByRole("grid", { name: /Dezember 2026/ })).toBeTruthy();
  });

  it("TimeField takes its clock from hourCycle, then hour12, then locale", () => {
    const parts = (props: Record<string, unknown>) => {
      const { unmount } = render(TimeField, { label: "Start", ...props });
      const count = within(
        screen.getByRole("group", { name: "Start" }),
      ).getAllByRole("spinbutton").length;
      unmount();
      return count;
    };
    expect(parts({})).toBe(3);
    expect(parts({ locale: "de" })).toBe(2);
    expect(parts({ locale: "en-US" })).toBe(3);
    expect(parts({ hourCycle: 24 })).toBe(2);
    expect(parts({ hour12: false })).toBe(2);
    expect(parts({ hourCycle: 12, hour12: false })).toBe(3);
    expect(parts({ locale: "en-US", hour12: false })).toBe(2);
  });

  it("DurationPicker names its parts and writes units in its words", async () => {
    render(DurationPicker, {
      label: "Schätzung",
      value: 480,
      labels: {
        presets: "Vorgaben",
        typed: "Andere Dauer",
        day: "T",
        hour: "Std",
        minute: "Min",
        unreadable: (examples: string[]) =>
          `Nicht lesbar. Etwa ${examples.join(", ")}.`,
      },
    });
    expect(screen.getByRole("group", { name: "Vorgaben" })).toBeTruthy();
    const field = screen.getByRole("textbox", { name: "Andere Dauer" });
    expect(field).toHaveValue("1T");
    expect(screen.getByRole("radio", { name: "1Std" })).toBeTruthy();
    const user = userEvent.setup();
    await user.clear(field);
    await user.type(field, "2 std 30 min{Enter}");
    expect(field).toHaveValue("2Std 30Min");
    await user.clear(field);
    await user.type(field, "bald{Enter}");
    expect(
      screen.getByText("Nicht lesbar. Etwa 45Min, 1Std 30Min, 1T."),
    ).toBeTruthy();
  });

  it("RelativeTime and formatRelative speak the locale when given one", () => {
    const ago = (ms: number) => new Date(now.getTime() - ms);
    expect(formatRelative(ago(5 * 60_000), now, "de")).toBe("vor 5 m");
    expect(formatRelative(ago(10_000), now, "de")).toBe("jetzt");
    expect(formatRelative(ago(-2 * 3_600_000), now, "de")).toBe("in 2 Std.");
    expect(formatRelative(ago(26 * 3_600_000), now, "en-US")).toBe("1d ago");
    const { container } = render(RelativeTime, {
      value: ago(3 * 3_600_000),
      now,
      locale: "de",
    });
    expect(container.querySelector("[aria-hidden]")).toHaveTextContent(
      "vor 3 Std.",
    );
  });

  it("formatTime and formatDuration take a locale and units", () => {
    expect(formatTime("21:30", false, "de")).toBe("21:30");
    expect(formatTime("21:30", true, "en-US")).toBe("9:30 PM");
    expect(
      formatDuration(90, { units: { hour: " Std.", minute: " Min." } }),
    ).toBe("1 Std. 30 Min.");
    expect(
      parseDuration("1t 2h", { dayMinutes: 480, units: { day: "T" } }),
    ).toBe(600);
  });

  it("DayStrip says today and its counts in its words", () => {
    render(DayStrip, {
      label: "Tag",
      today: "2026-12-07",
      locale: "de",
      marks: (date: string) =>
        date === "2026-12-07" ? [{ done: true }, { done: false }] : [],
      labels: {
        today: "Heute",
        todayName: (date: string) => `Heute, ${date}`,
        done: (done: number, total: number) => `${done} von ${total} erledigt`,
        previousWeek: "Vorige Woche",
        nextWeek: "Nächste Woche",
      },
    });
    const today = screen.getByRole("radio", { name: /^Heute, .*7.*Dez/ });
    expect(today).toHaveAccessibleName(/1 von 2 erledigt$/);
    expect(today).toHaveTextContent("Heute");
    expect(screen.getByRole("button", { name: "Vorige Woche" })).toBeTruthy();
    expect(screen.getByText(months)).toBeTruthy();
  });

  it("MonthGrid, YearGrid and HistoryStrip name days in their words", () => {
    const labels = {
      today: (date: string) => `Heute, ${date}`,
      nothing: "nichts",
      full: "alles",
      rest: "Pause",
      notCounted: "zählt nicht",
      previousMonth: "Voriger Monat",
      nextMonth: "Nächster Monat",
    };
    const day = (date: string) =>
      date === "2026-12-07" ? 0.5 : date === "2026-12-01" ? 1 : 0;
    const { unmount } = render(MonthGrid, {
      label: "Lesen",
      day,
      today: "2026-12-07",
      locale: "de",
      labels,
    });
    expect(screen.getByText("Dezember 2026")).toBeTruthy();
    expect(
      screen.getByRole("img", { name: /^Heute, .*: 50\s%$/ }),
    ).toBeTruthy();
    expect(screen.getByRole("img", { name: /1\..*: alles$/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Voriger Monat" })).toBeTruthy();
    unmount();

    for (const Grid of [YearGrid, HistoryStrip]) {
      const { unmount } = render(Grid, {
        label: "Lesen",
        day,
        today: "2026-12-07",
        weeks: 2,
        locale: "de",
        labels,
      });
      expect(
        screen.getAllByRole("img", { name: /: (alles|nichts)$/ }).length,
      ).toBeGreaterThan(0);
      unmount();
    }
  });
});
