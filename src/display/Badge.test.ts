import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import BadgeHarness from "./fixtures/BadgeHarness.svelte";

describe("Badge", () => {
  it("maps a label hue to its token", () => {
    const { container } = render(BadgeHarness, { props: { color: "red" } });
    const badge = container.querySelector(".mica-badge") as HTMLElement;
    expect(badge.style.getPropertyValue("--hue")).toBe("var(--mica-label-red)");
    expect(badge.querySelector(".mica-badge-dot")).not.toBeNull();
  });

  it("takes a state name and its text shade", () => {
    const { container } = render(BadgeHarness, { props: { color: "info" } });
    const badge = container.querySelector(".mica-badge") as HTMLElement;
    expect(badge.style.getPropertyValue("--hue")).toBe(
      "var(--mica-info-solid)",
    );
    expect(badge.style.getPropertyValue("--hue-text")).toBe(
      "var(--mica-info-text)",
    );
  });

  it("takes any CSS color", () => {
    const { container } = render(BadgeHarness, { props: { color: "#ff0" } });
    const badge = container.querySelector(".mica-badge") as HTMLElement;
    expect(badge.style.getPropertyValue("--hue")).toBe("#ff0");
  });

  it("sets short codes in mono when asked", () => {
    const { container } = render(BadgeHarness, { props: { mono: true } });
    expect(container.querySelector(".mica-badge")).toHaveClass("mono");
    const plain = render(BadgeHarness).container;
    expect(plain.querySelector(".mica-badge")).not.toHaveClass("mono");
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
