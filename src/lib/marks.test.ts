import { describe, expect, it } from "vitest";
import { findMarks, splitMarks, tidyMarks } from "./marks";

describe("marks", () => {
  it("finds every match of each pattern, in text order", () => {
    const marks = findMarks("Fix menus !high #ui @slate #bug", [
      { pattern: /#\w+/, color: "purple", kind: "label" },
      { pattern: /!\w+/, color: "red", kind: "priority" },
    ]);
    expect(marks.map((m) => [m.start, m.end, m.kind])).toEqual([
      [10, 15, "priority"],
      [16, 19, "label"],
      [27, 31, "label"],
    ]);
  });

  it("drops overlaps (earlier wins) and empty marks, and clamps to the text", () => {
    expect(
      tidyMarks("abcdef", [
        { start: 2, end: 5 },
        { start: 0, end: 3 },
        { start: 4, end: 9 },
        { start: 5, end: 5 },
      ]),
    ).toEqual([
      { start: 0, end: 3 },
      { start: 4, end: 6 },
    ]);
    expect(findMarks("aaa", [{ pattern: /x*/ }])).toEqual([]);
  });

  it("cuts text into runs", () => {
    const runs = splitMarks("a #b c", [{ start: 2, end: 4, kind: "label" }]);
    expect(runs.map((r) => [r.text, r.mark?.kind])).toEqual([
      ["a ", undefined],
      ["#b", "label"],
      [" c", undefined],
    ]);
  });
});
