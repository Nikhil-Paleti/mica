import { describe, expect, it } from "vitest";
import { edge, step, typeahead } from "./list";

const off =
  (...indexes: number[]) =>
  (i: number) =>
    indexes.includes(i);

describe("step", () => {
  it("moves and wraps", () => {
    expect(step(3, 0, 1)).toBe(1);
    expect(step(3, 2, 1)).toBe(0);
    expect(step(3, 0, -1)).toBe(2);
  });

  it("skips disabled items", () => {
    expect(step(4, 0, 1, off(1, 2))).toBe(3);
    expect(step(4, 0, -1, off(3))).toBe(2);
  });

  it("returns -1 when nothing is enabled or the list is empty", () => {
    expect(step(2, 0, 1, off(0, 1))).toBe(-1);
    expect(step(0, -1, 1)).toBe(-1);
  });
});

describe("edge", () => {
  it("finds the first and last enabled items", () => {
    expect(edge(4, "first", off(0))).toBe(1);
    expect(edge(4, "last", off(3))).toBe(2);
  });
});

describe("typeahead", () => {
  const labels = ["Backlog", "Todo", "In progress", "In review", "Done"];

  it("finds the next label starting with the query", () => {
    expect(typeahead(labels, "in", -1)).toBe(2);
    expect(typeahead(labels, "in", 2)).toBe(3);
    expect(typeahead(labels, "IN", 3)).toBe(2);
  });

  it("skips disabled items and misses cleanly", () => {
    expect(typeahead(labels, "in", -1, off(2))).toBe(3);
    expect(typeahead(labels, "x", -1)).toBe(-1);
    expect(typeahead(labels, "", -1)).toBe(-1);
  });
});
