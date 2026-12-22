import { render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import Skeleton from "./Skeleton.svelte";
import SkeletonRows from "./SkeletonRows.svelte";

describe("Skeleton", () => {
  it("is hidden from screen readers and takes a size", () => {
    const { container } = render(Skeleton, {
      props: { shape: "block", width: "120px", height: "68px" },
    });
    const bone = container.querySelector(".mica-skeleton") as HTMLElement;
    expect(bone).toHaveAttribute("aria-hidden", "true");
    expect(bone).toHaveClass("block");
    expect(bone.style.width).toBe("120px");
    expect(bone.style.height).toBe("68px");
  });
});

describe("SkeletonRows", () => {
  it("says it is loading once, and hides its rows", () => {
    const { container } = render(SkeletonRows, { props: { count: 4 } });
    expect(screen.getByRole("status")).toHaveTextContent("Loading");
    const rows = container.querySelectorAll(".mica-skeleton-rows-row");
    expect(rows).toHaveLength(4);
    rows.forEach((row) =>
      expect(row.closest('[aria-hidden="true"]')).not.toBeNull(),
    );
  });

  it("draws the parts a row will have", () => {
    const { container } = render(SkeletonRows, {
      props: {
        count: 1,
        leading: "media",
        description: true,
        end: true,
        label: "Loading posts",
      },
    });
    expect(screen.getByRole("status")).toHaveTextContent("Loading posts");
    expect(container.querySelectorAll(".mica-skeleton")).toHaveLength(4);
    expect(container.querySelector(".mica-skeleton-rows-media")).not.toBeNull();
    expect(container.querySelector(".circle")).toBeNull();
  });

  // Its rows are ListRows, so nothing moves when the real ones arrive.
  it.each([
    { size: "md", description: false },
    { size: "md", description: true },
    { size: "sm", description: false },
    { size: "sm", description: true },
  ] as const)("is as tall as the ListRow it stands for: %o", (props) => {
    const { container } = render(SkeletonRows, {
      props: { count: 1, ...props },
    });
    const row = container.querySelector(".mica-list-row")!;
    expect(row).toHaveClass("mica-list-row", props.size);
    expect(!!row.querySelector(".mica-list-row-description")).toBe(
      props.description,
    );
  });
});
