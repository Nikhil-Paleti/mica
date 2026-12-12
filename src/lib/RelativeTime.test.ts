import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import RelativeTime from "./RelativeTime.svelte";

const now = new Date(2026, 11, 12, 10, 40);
const at = new Date(now.getTime() - 3 * 60 * 60_000);

describe("RelativeTime", () => {
  afterEach(() => vi.useRealTimers());

  it("says how long ago in a time element, with the full date for screen readers", () => {
    const { container } = render(RelativeTime, {
      props: { value: at, now, locale: "en-US" },
    });
    const time = container.querySelector("time") as HTMLTimeElement;
    expect(time).toHaveAttribute("datetime", at.toISOString());
    expect(time).not.toHaveAttribute("tabindex");
    expect(time.querySelector("[aria-hidden]")).toHaveTextContent("3h ago");
    expect(time).toHaveTextContent("3h ago, Sat, Dec 12, 2026, 7:40 AM");
  });

  it("shows the full date in a tooltip on hover", async () => {
    const { container } = render(RelativeTime, {
      props: { value: at, now, locale: "en-US" },
    });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.hover(container.querySelector("time")!);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Sat, Dec 12, 2026, 7:40 AM",
    );
  });

  it("follows the clock when no time is given", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
    vi.setSystemTime(now);
    const { container } = render(RelativeTime, {
      props: { value: new Date(now.getTime() - 59 * 60_000) },
    });
    const shown = () =>
      container.querySelector("[aria-hidden]")?.textContent?.trim();
    expect(shown()).toBe("59m ago");
    await vi.advanceTimersByTimeAsync(60_000);
    expect(shown()).toBe("1h ago");
  });

  it("shows a value it can't read as it is", () => {
    const { container } = render(RelativeTime, {
      props: { value: "someday", now },
    });
    expect(container.querySelector("time")).toBeNull();
    expect(container).toHaveTextContent("someday");
  });
});
