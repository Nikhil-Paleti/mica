import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import TimerBar from "./TimerBar.svelte";

afterEach(() => vi.useRealTimers());

describe("TimerBar", () => {
  it("ticks every second from when it started", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 7, 10, 0, 0));
    render(TimerBar, {
      props: {
        since: Date.now() - 65_000,
        title: "Write the patterns page",
        tag: "ENG-12",
        onstop: () => {},
      },
    });
    expect(screen.getByRole("group", { name: "Timer running on ENG-12" }));
    expect(screen.getByText("1:05")).toBeTruthy();
    await vi.advanceTimersByTimeAsync(2000);
    expect(screen.getByText("1:07")).toBeTruthy();
  });

  it("adds time logged earlier, opens and stops", async () => {
    const onopen = vi.fn();
    const onstop = vi.fn();
    render(TimerBar, {
      props: {
        since: Date.now(),
        offset: 3_600_000,
        title: "Review",
        onopen,
        onstop,
      },
    });
    expect(screen.getByText(/^1:00:0\d$/)).toBeTruthy();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Review" }));
    await user.click(screen.getByRole("button", { name: "Stop timer" }));
    expect(onopen).toHaveBeenCalledOnce();
    expect(onstop).toHaveBeenCalledOnce();
  });
});
