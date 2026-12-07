import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BadgeHarness from "./fixtures/BadgeHarness.svelte";

describe("Badge", () => {
  it("maps a label hue to its token", () => {
    const { container } = render(BadgeHarness, { props: { color: "red" } });
    const badge = container.querySelector(".badge") as HTMLElement;
    expect(badge.style.getPropertyValue("--hue")).toBe("var(--mica-label-red)");
    expect(badge.querySelector(".dot")).not.toBeNull();
  });

  it("takes any CSS color", () => {
    const { container } = render(BadgeHarness, { props: { color: "#ff0" } });
    const badge = container.querySelector(".badge") as HTMLElement;
    expect(badge.style.getPropertyValue("--hue")).toBe("#ff0");
  });

  it("has no remove button unless asked, then calls onremove", async () => {
    const { unmount } = render(BadgeHarness);
    expect(screen.queryByRole("button")).toBeNull();
    unmount();
    const onremove = vi.fn();
    render(BadgeHarness, { props: { onremove } });
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Remove bug" }));
    expect(onremove).toHaveBeenCalledOnce();
  });
});
