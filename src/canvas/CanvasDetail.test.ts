import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import CanvasItem from "./CanvasItem.svelte";
import DetailHarness from "./fixtures/DetailHarness.svelte";

const item = () => screen.getByRole("button", { name: "Item a" });

describe("canvas detail levels", () => {
  it.each([
    [1, "full"],
    [0.6, "compact"],
    [0.3, "overview"],
  ])("tells content the level at zoom %s", (scale, detail) => {
    const { container } = render(DetailHarness, { props: { scale } });
    expect(item()).toHaveTextContent(detail);
    expect(item()).toHaveAttribute("data-detail", detail);
    expect(
      container.querySelector(".mica-canvas-surface-world"),
    ).toHaveAttribute("data-detail", detail);
  });

  it("takes its own thresholds", () => {
    render(DetailHarness, {
      props: { scale: 0.6, levels: { compact: 0.5 } },
    });
    expect(item()).toHaveTextContent("full");
  });

  it("is full outside a surface", () => {
    render(CanvasItem, {
      props: { id: "a", label: "Item a", x: 0, y: 0, width: 100 },
    });
    expect(item()).toHaveAttribute("data-detail", "full");
  });
});
