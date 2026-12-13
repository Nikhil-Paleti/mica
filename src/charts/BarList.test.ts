import { render, screen, within } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import BarList, { type BarItem } from "./BarList.svelte";

const hours = (minutes: number) => `${Math.floor(minutes / 60)}h`;

const items: BarItem[] = [
  {
    id: "a",
    label: "Documentation",
    value: 240,
    split: 180,
    detail: "3h work, 1h personal",
    color: "blue",
  },
  { id: "b", label: "Self-hosting", value: 360, color: "teal" },
  {
    id: "c",
    label: "Reading",
    value: 0,
    note: "Nothing in 9 days",
    noteColor: "warn",
  },
];

describe("BarList", () => {
  it("lists named bars with their values, longest as full", () => {
    render(BarList, {
      props: { items, label: "Hours this week", format: hours },
    });
    const list = screen.getByRole("list", { name: "Hours this week" });
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent(
      /^Documentation\s*3h work, 1h personal\s*4h$/,
    );
    expect(rows[1]).toHaveTextContent(/^Self-hosting\s*6h$/);

    const first = rows[0]!.querySelectorAll<HTMLElement>(".mica-meter-track i");
    expect([...first].map((i) => i.className.split(" ")[0])).toEqual([
      "used",
      "plan",
    ]);
    expect(first[0]!.style.width).toBe("50%");
    expect(parseFloat(first[1]!.style.width)).toBeCloseTo((60 / 360) * 100);
    expect(rows[0]!.style.getPropertyValue("--meter")).toBe(
      "var(--mica-label-blue)",
    );

    const self = rows[1]!.querySelectorAll<HTMLElement>(".mica-meter-track i");
    expect(self).toHaveLength(1);
    expect(self[0]!.style.width).toBe("100%");
  });

  it("writes a note under a bar in its color", () => {
    render(BarList, { props: { items, label: "Hours" } });
    const note = screen.getByText("Nothing in 9 days");
    expect(note.style.color).toBe("var(--mica-warn-text)");
  });

  it("measures against a given max and keeps an empty list's bars at 0", () => {
    render(BarList, {
      props: {
        items: [{ id: "x", label: "Games", value: 1, valueText: "1 of 2" }],
        label: "Games",
        max: 2,
      },
    });
    expect(screen.getByRole("listitem")).toHaveTextContent(/^Games\s*1 of 2$/);
    const bar = screen
      .getByRole("listitem")
      .querySelector<HTMLElement>(".used")!;
    expect(bar.style.width).toBe("50%");
  });

  it("marks each item's budget and draws the part past it in danger", () => {
    render(BarList, {
      props: {
        label: "Hours",
        format: hours,
        items: [
          { id: "a", label: "Work", value: 300, budget: 240 },
          { id: "b", label: "Home", value: 60, split: 30, budget: 120 },
          { id: "c", label: "Side", value: 180, split: 60, budget: 120 },
        ],
      },
    });
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent(/^Work\s*5h\s*, budget 4h, 1h over$/);
    expect(rows[0]).toHaveClass("over");
    expect(rows[1]).toHaveTextContent(/^Home\s*1h\s*, budget 2h$/);
    expect(rows[1]).not.toHaveClass("over");

    const width = (row: HTMLElement, cls: string) =>
      parseFloat(
        row.querySelector<HTMLElement>(`.${cls}`)?.style.width ?? "NaN",
      );
    // Work: full is 300, so the budget sits at 80% and 20% runs over.
    expect(rows[0]!.querySelector<HTMLElement>(".limit")!.style.left).toBe(
      "80%",
    );
    expect(width(rows[0]!, "used-over")).toBeCloseTo(20);
    expect(rows[0]!.querySelector(".plan-over")).toBeNull();
    // Home is under: no over parts.
    expect(rows[1]!.querySelector(".used-over, .plan-over")).toBeNull();
    // Side: the solid part is under budget, the light part runs past it.
    expect(rows[2]!.querySelector(".used-over")).toBeNull();
    expect(width(rows[2]!, "plan-over")).toBeCloseTo(20);
  });

  it("counts budgets when it picks the full length", () => {
    render(BarList, {
      props: {
        label: "Hours",
        items: [{ id: "a", label: "Work", value: 100, budget: 200 }],
      },
    });
    const solid = screen
      .getByRole("listitem")
      .querySelector<HTMLElement>(".used")!;
    expect(solid.style.width).toBe("50%");
  });

  it("takes limit, and budget still works until 0.14", () => {
    render(BarList, {
      props: {
        label: "Hours",
        format: hours,
        items: [
          { id: "a", label: "Work", value: 300, limit: 240 },
          { id: "b", label: "Home", value: 300, budget: 240 },
          { id: "c", label: "Side", value: 300, limit: 240, budget: 60 },
        ],
      },
    });
    for (const row of screen.getAllByRole("listitem")) {
      expect(row).toHaveTextContent(/, budget 4h, 1h over$/);
      expect(row.querySelector<HTMLElement>(".limit")!.style.left).toBe("80%");
    }
  });
});
