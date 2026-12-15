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
    rows.forEach((row) => expect(row).toHaveAttribute("aria-hidden", "true"));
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
});
