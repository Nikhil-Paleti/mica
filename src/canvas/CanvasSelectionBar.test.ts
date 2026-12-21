import { render } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import SelectionBarHarness from "./fixtures/SelectionBarHarness.svelte";

const shown = () =>
  document
    .querySelector(".mica-canvas-selection-bar")!
    .textContent!.replace(/\s+/g, " ")
    .trim();

describe("CanvasSelectionBar", () => {
  it("is empty and hidden while nothing is selected", () => {
    render(SelectionBarHarness);
    const root = document.querySelector(".mica-canvas-selection-bar")!;
    expect(root).toHaveAttribute("role", "status");
    expect(root).not.toHaveClass("shown");
    expect(root.textContent!.trim()).toBe("");
  });

  it("names one selected item, with its keys and the app's buttons", () => {
    render(SelectionBarHarness, {
      props: { selected: ["a"], onconnect: () => {} },
    });
    expect(shown()).toBe(
      "Item a selected Enter opens it L draws a link Act on 1",
    );
  });

  it("counts several, names a connector, and leaves L out without onconnect", async () => {
    const { rerender } = render(SelectionBarHarness, {
      props: { selected: ["a", "b"] },
    });
    expect(shown()).toBe("2 selected Enter opens it Act on 2");
    await rerender({ selected: ["ab"] });
    expect(shown()).toBe("blocks selected Enter opens it Act on 1");
  });

  it("takes the app's hints and words", () => {
    render(SelectionBarHarness, {
      props: {
        selected: ["b"],
        bar: {
          hints: [{ key: "Tab", label: "adds one beside it" }],
          labels: { selected: (names: string[]) => `Picked ${names.join()}` },
        },
      },
    });
    expect(shown()).toBe("Picked Item b Tab adds one beside it Act on 1");
  });
});
