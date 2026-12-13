import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TimerToggle from "./TimerToggle.svelte";

describe("TimerToggle", () => {
  it("is a toggle button that keeps its name and asks for the other state", async () => {
    const onchange = vi.fn();
    const { rerender } = render(TimerToggle, {
      props: { running: false, label: "Timer for WRK-12", onchange },
    });
    const button = screen.getByRole("button", { name: "Timer for WRK-12" });
    expect(button.getAttribute("aria-pressed")).toBe("false");
    expect(button.getAttribute("title")).toBe("Start timer");

    const user = userEvent.setup();
    await user.click(button);
    expect(onchange).toHaveBeenLastCalledWith(true);

    await rerender({ running: true, label: "Timer for WRK-12", onchange });
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(button.getAttribute("title")).toBe("Stop timer");
    await user.click(button);
    expect(onchange).toHaveBeenLastCalledWith(false);
  });

  it("keeps a press to itself inside a row", async () => {
    const onrow = vi.fn();
    const row = document.createElement("div");
    const target = row.appendChild(document.createElement("span"));
    row.addEventListener("click", onrow);
    document.body.append(row);
    render(TimerToggle, {
      target,
      props: { running: false, label: "Timer", reveal: true },
    });
    const button = screen.getByRole("button", { name: "Timer" });
    expect(button.classList.contains("reveal")).toBe(true);
    await userEvent.setup().click(button);
    expect(onrow).not.toHaveBeenCalled();
    row.remove();
  });

  it("starts and stops from the keyboard", async () => {
    const onchange = vi.fn();
    render(TimerToggle, {
      props: { running: false, label: "Timer", onchange },
    });
    const user = userEvent.setup();
    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onchange).toHaveBeenCalledTimes(2);
  });
});
