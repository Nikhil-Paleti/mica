import { fireEvent, render, screen } from "@testing-library/svelte";
import { describe, expect, it } from "vitest";
import MediaThumbnail from "./MediaThumbnail.svelte";
import { formatLength } from "./index";

describe("MediaThumbnail", () => {
  it("shows the picture at its ratio, lazily, with its alt text", () => {
    const { container } = render(MediaThumbnail, {
      props: { src: "/a.jpg", alt: "Rover on sand", ratio: "1", width: "96px" },
    });
    const img = screen.getByRole("img", { name: "Rover on sand" });
    expect(img).toHaveAttribute("src", "/a.jpg");
    expect(img).toHaveAttribute("loading", "lazy");
    const frame = container.querySelector(
      ".mica-media-thumbnail",
    ) as HTMLElement;
    expect(frame.style.aspectRatio).toBe("1 / 1");
    expect(frame.style.width).toBe("96px");
  });

  it("tries the fallback picture, then an icon, as each one fails", async () => {
    render(MediaThumbnail, {
      props: { src: "/gone.jpg", fallbackSrc: "/site.png", alt: "Teardown" },
    });
    await fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img")).toHaveAttribute("src", "/site.png");
    await fireEvent.error(screen.getByRole("img"));
    const empty = screen.getByRole("img", { name: "Teardown" });
    expect(empty.tagName).toBe("SPAN");
    expect(empty.querySelector("svg")).not.toBeNull();
  });

  it("keeps a decorative fallback out of the reading order", () => {
    const { container } = render(MediaThumbnail, { props: { alt: "" } });
    expect(screen.queryByRole("img")).toBeNull();
    expect(
      container.querySelector(".mica-media-thumbnail-empty"),
    ).toHaveAttribute("aria-hidden", "true");
  });

  it("shows a video's length and names it for screen readers", () => {
    const { container, rerender } = render(MediaThumbnail, {
      props: { src: "/v.jpg", alt: "", duration: 754 },
    });
    const badge = container.querySelector(
      ".mica-media-thumbnail-duration",
    ) as HTMLElement;
    expect(badge).toHaveTextContent("Length 12:34");
    rerender({ src: "/v.jpg", alt: "", duration: "Live" });
    expect(
      container.querySelector(".mica-media-thumbnail-duration"),
    ).toHaveTextContent("Live");
  });
});

describe("formatLength", () => {
  it("writes minutes and seconds, with hours when there are some", () => {
    expect(formatLength(5)).toBe("0:05");
    expect(formatLength(754)).toBe("12:34");
    expect(formatLength(3725)).toBe("1:02:05");
  });
});
