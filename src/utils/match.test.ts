import { describe, expect, it } from "vitest";
import { match, rank } from "./match";

describe("match", () => {
  it("matches everything for an empty query", () => {
    expect(match("", "Anything")).toEqual({ score: 0, ranges: [] });
  });

  it("marks a substring as one range", () => {
    expect(match("task", "New task")!.ranges).toEqual([[4, 8]]);
  });

  it("matches letters in order, preferring word starts", () => {
    expect(match("nt", "New task")!.ranges).toEqual([
      [0, 1],
      [4, 5],
    ]);
    expect(match("xz", "New task")).toBeNull();
    expect(match("tn", "New task")).toBeNull();
  });

  it("ranks starts and word starts first", () => {
    const names = ["Rename tag", "New task", "Settings", "Go to tasks"];
    expect(rank(names, "ta", (n) => n).map((r) => r.item)).toEqual([
      "New task",
      "Go to tasks",
      "Rename tag",
    ]);
    expect(rank(names, "nt", (n) => n)[0]!.item).toBe("New task");
  });
});
