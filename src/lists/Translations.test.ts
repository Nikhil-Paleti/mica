// Lists, meters, display and feedback in another language: `labels`
// replaces their own words and `locale` the way they write numbers. English
// stays the default, which each component's own tests check.
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import BarList from "../charts/BarList.svelte";
import CapacityMeter from "../charts/CapacityMeter.svelte";
import EstimateBar from "../charts/EstimateBar.svelte";
import ProgressCount from "../charts/ProgressCount.svelte";
import SlotMeter from "../charts/SlotMeter.svelte";
import Sparkbars from "../charts/Sparkbars.svelte";
import WeekdayBars from "../charts/WeekdayBars.svelte";
import Kbd from "../display/Kbd.svelte";
import MediaThumbnail from "../display/MediaThumbnail.svelte";
import NewItemsPill from "../feedback/NewItemsPill.svelte";
import PageHeader from "../layout/PageHeader.svelte";
import ParentLine from "../patterns/ParentLine.svelte";
import PriorityIcon from "../patterns/PriorityIcon.svelte";
import StatusIcon from "../patterns/StatusIcon.svelte";
import TimerBar from "../patterns/TimerBar.svelte";
import BoardHarness from "./fixtures/BoardHarness.svelte";

describe("labels and locale", () => {
  it("NewItemsPill picks the plural form for the count and the locale", () => {
    const labels = {
      one: (n: string) => `${n} new post`,
      other: (n: string) => `${n} new posts`,
    };
    const { rerender } = render(NewItemsPill, {
      count: 1,
      labels,
      onclick: () => {},
    });
    expect(screen.getByRole("button")).toHaveTextContent("1 new post");
    rerender({ count: 2, labels, onclick: () => {} });
    expect(screen.getByRole("button")).toHaveTextContent("2 new posts");
    // English with no labels reads as before.
    rerender({ count: 1, noun: "posts", labels: undefined, onclick: () => {} });
    expect(screen.getByRole("button")).toHaveTextContent("1 new posts");
    // Polish has a "few" form; the count is written in the locale.
    rerender({
      count: 3,
      locale: "pl",
      labels: {
        one: (n: string) => `${n} nowy wpis`,
        few: (n: string) => `${n} nowe wpisy`,
        other: (n: string) => `${n} nowych wpisów`,
      },
      onclick: () => {},
    });
    expect(screen.getByRole("button")).toHaveTextContent("3 nowe wpisy");
  });

  it("meters say their amounts in their words and the locale", () => {
    render(CapacityMeter, {
      value: 1500,
      planned: 2500,
      limit: 2000,
      label: "Arbeit",
      locale: "de",
      labels: {
        amount: (used: string, limit: string) => `${used} von ${limit}`,
        used: (used: string, limit: string) => `${used} genutzt von ${limit}`,
        planned: (planned: string) => `${planned} geplant`,
        over: (over: string) => `${over} drüber`,
      },
    });
    expect(screen.getByRole("meter", { name: "Arbeit" })).toHaveAttribute(
      "aria-valuetext",
      "1.500 genutzt von 2.000, 2.500 geplant, 500 drüber",
    );
    expect(screen.getByText("1.500 von 2.000")).toBeTruthy();

    render(CapacityMeter, {
      value: 3,
      label: "Ohne",
      labels: { unset: "Kein Limit" },
    });
    expect(screen.getByRole("img", { name: "Ohne: 3 used, kein limit" }));

    render(EstimateBar, {
      value: 1200,
      limit: 1000,
      label: "Zeit",
      locale: "de",
      labels: {
        spent: (spent: string, limit: string) =>
          `${spent} von ${limit} geschätzt`,
        over: (over: string) => `${over} drüber`,
      },
    });
    expect(screen.getByRole("meter", { name: "Zeit" })).toHaveAttribute(
      "aria-valuetext",
      "1.200 von 1.000 geschätzt, 200 drüber",
    );

    render(ProgressCount, {
      value: 1200,
      max: 3000,
      label: "Teile",
      format: "long",
      locale: "de",
      labels: {
        done: (value: string, max: string) => `${value} von ${max} erledigt`,
      },
    });
    expect(screen.getByText("1.200 von 3.000 erledigt")).toBeTruthy();

    render(SlotMeter, { value: 1, max: 2, label: "Plätze", locale: "de" });
    expect(screen.getByRole("meter", { name: "Plätze" })).toHaveAttribute(
      "aria-valuetext",
      "1 of 2",
    );
  });

  it("charts say their values in their words and the locale", () => {
    render(Sparkbars, {
      values: [1500, 2500],
      limit: 2000,
      label: "Woche",
      locale: "de",
      labels: {
        limit: (limit: string) => `Grenze ${limit}`,
        over: (value: string) => `${value} drüber`,
      },
    });
    expect(
      screen.getByRole("table", {
        name: "Woche, Grenze 2.000: 1.500, 2.500 drüber",
      }),
    ).toBeTruthy();

    render(WeekdayBars, {
      label: "Tage",
      values: [0.5, null, 1, 1, 1, 1, 1],
      locale: "de",
      labels: { none: "nichts fällig" },
    });
    expect(screen.getByRole("rowheader", { name: "Sonntag" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: /^50\s%$/ })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "nichts fällig" })).toBeTruthy();

    const { container } = render(BarList, {
      label: "Stunden",
      locale: "de",
      items: [{ id: "a", label: "Arbeit", value: 1500, limit: 1000 }],
      labels: {
        limit: (limit: string) => `Budget ${limit}`,
        over: (over: string) => `${over} drüber`,
      },
    });
    expect(container.querySelector(".mica-visually-hidden")).toHaveTextContent(
      ", Budget 1.000, 500 drüber",
    );
  });

  it("Board says moves and help in its words and counts in the locale", async () => {
    render(BoardHarness, {
      locale: "de",
      labels: {
        moved: (column: string, position: number) =>
          `Nach ${column} verschoben, Platz ${position}`,
        help: "Enter öffnet.",
      },
    });
    const card = document.querySelector<HTMLElement>("[data-card='a']")!;
    expect(card).toHaveAccessibleDescription("Enter öffnet.");
    card.focus();
    await userEvent.setup().keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(
      screen.getByText("Nach Medium verschoben, Platz 1"),
    ).toBeInTheDocument();
  });

  it("display, patterns and layout name things in their words", () => {
    const { container } = render(Kbd, {
      keys: [["⌘", "K"], ["P"]],
      labels: { then: "dann", keys: { "⌘": "Befehl" } },
    });
    expect(container.querySelector("kbd")).toHaveAccessibleName(
      "Befehl K dann P",
    );
    expect(container.querySelector(".mica-kbd-then")).toHaveTextContent("dann");

    render(MediaThumbnail, {
      alt: "",
      duration: 754,
      labels: { length: "Länge" },
    });
    expect(screen.getByText("Länge")).toBeTruthy();

    render(StatusIcon, { status: "done", labels: { done: "Erledigt" } });
    expect(screen.getByRole("img", { name: "Erledigt" })).toBeTruthy();
    render(PriorityIcon, { priority: 1, labels: { 1: "Dringend" } });
    expect(screen.getByRole("img", { name: "Dringend" })).toBeTruthy();

    render(ParentLine, {
      tag: "OPS-3",
      title: "Umzug",
      labels: {
        name: (tag: string, title: string) => `Teil von ${tag}, ${title}`,
      },
    });
    expect(screen.getByTitle("Teil von OPS-3, Umzug")).toBeTruthy();

    render(TimerBar, {
      since: Date.now(),
      title: "Umzug",
      tag: "OPS-3",
      onstop: () => {},
      labels: {
        running: (tag?: string) => `Timer läuft für ${tag}`,
        stop: "Timer anhalten",
      },
    });
    expect(
      screen.getByRole("group", { name: "Timer läuft für OPS-3" }),
    ).toBeTruthy();
    expect(screen.getByRole("button", { name: "Timer anhalten" })).toBeTruthy();

    render(PageHeader, {
      title: "Projekte",
      breadcrumb: [{ label: "Start", href: "/" }],
      labels: { breadcrumb: "Brotkrumen" },
    });
    expect(screen.getByRole("navigation", { name: "Brotkrumen" })).toBeTruthy();
  });
});
