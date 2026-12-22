import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import SliderHarness from "./fixtures/SliderHarness.svelte";

describe("Slider", () => {
  it("is a named slider with a spoken value, moved by keys", async () => {
    const onkey = vi.fn();
    render(SliderHarness, { props: { onkey } });
    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    expect(thumb).toHaveAttribute("aria-valuetext", "50%");
    const user = userEvent.setup();
    thumb.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByText(/volume 52,/)).toBeTruthy();
    expect(thumb).toHaveAttribute("aria-valuetext", "52%");
    expect(screen.getByText(/committed 52/)).toBeTruthy();
    await user.keyboard("{End}");
    expect(screen.getByText(/volume 100,/)).toBeTruthy();
    await user.keyboard("{Home}");
    expect(screen.getByText(/volume 0,/)).toBeTruthy();
    expect(onkey).not.toHaveBeenCalled();
  });

  it("draws its track in pieces around the thumbs", () => {
    const { container } = render(SliderHarness);
    const pieces = [...container.querySelectorAll(".mica-slider")].map((s) =>
      [...s.querySelectorAll<HTMLElement>(".mica-slider-track")].map((t) => [
        t.classList.contains("active"),
        t.style.getPropertyValue("--from"),
        t.style.getPropertyValue("--to"),
      ]),
    );
    expect(pieces[0]).toEqual([
      [true, "0", "0.5"],
      [false, "0.5", "1"],
    ]);
    expect(pieces[1]!.map(([active]) => active)).toEqual([false, true, false]);
  });

  it("has two named thumbs for a range, each moved by its step", async () => {
    render(SliderHarness);
    const low = screen.getByRole("slider", { name: "Price minimum" });
    const high = screen.getByRole("slider", { name: "Price maximum" });
    expect(low).toHaveAttribute("aria-valuenow", "20");
    expect(high).toHaveAttribute("aria-valuenow", "80");
    const user = userEvent.setup();
    low.focus();
    await user.keyboard("{ArrowRight}");
    high.focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByText(/price 25-75/)).toBeTruthy();
  });
});
