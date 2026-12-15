import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import { match } from "../utils/match";
import Highlight from "./Highlight.svelte";

const marked = (container: HTMLElement) =>
  [...container.querySelectorAll("mark")].map((m) => m.textContent);

describe("Highlight", () => {
  it("marks each range and keeps the text between them", () => {
    const { container } = render(Highlight, {
      props: {
        text: "Fix sheet scroll",
        ranges: [
          [0, 3],
          [10, 16],
        ],
      },
    });
    expect(container.textContent).toBe("Fix sheet scroll");
    expect(marked(container)).toEqual(["Fix", "scroll"]);
    expect(container.querySelector("mark")).toHaveClass("mica-highlight-mark");
  });

  it("is plain text without ranges", () => {
    const { container } = render(Highlight, { props: { text: "Inbox" } });
    expect(container.textContent).toBe("Inbox");
    expect(container.querySelector("mark")).toBeNull();
  });

  it("draws the ranges match() finds", () => {
    const text = "Open settings";
    const found = match("os", text)!;
    const { container } = render(Highlight, {
      props: { text, ranges: found.ranges },
    });
    expect(container.textContent).toBe(text);
    expect(marked(container).join("").toLowerCase()).toBe("os");
  });
});
