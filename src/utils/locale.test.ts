import { describe, expect, it } from "vitest";
import { formatNumber, numberFormat, plural, withLabels } from "./locale";

describe("withLabels", () => {
  it("keeps English for every key not given, and ignores undefined", () => {
    const english = { close: "Close", empty: "No matches" };
    expect(withLabels(english, undefined)).toBe(english);
    expect(
      withLabels(english, { close: "Schließen", empty: undefined }),
    ).toEqual({ close: "Schließen", empty: "No matches" });
    expect(english.close).toBe("Close");
  });
});

describe("plural", () => {
  it("picks the form the locale's rules ask for, English by default", () => {
    const forms = { one: "post", other: "posts" };
    expect(plural(1, forms)).toBe("post");
    expect(plural(2, forms)).toBe("posts");
    expect(plural(0, forms)).toBe("posts");
    // French counts 0 as one; Polish has a few form.
    expect(plural(0, forms, "fr")).toBe("post");
    expect(plural(3, { one: "a", few: "b", other: "c" }, "pl")).toBe("b");
    expect(plural(3, { one: "a", other: "c" }, "pl")).toBe("c");
  });
});

describe("formatNumber", () => {
  it("writes the number as before with no locale, and per locale with one", () => {
    expect(formatNumber(1234.5)).toBe("1234.5");
    expect(formatNumber(1234.5, "de")).toBe("1.234,5");
  });

  it("makes one formatter per locale and options", () => {
    expect(numberFormat("de")).toBe(numberFormat("de"));
    expect(numberFormat("de", { style: "percent" })).not.toBe(
      numberFormat("de"),
    );
  });
});
