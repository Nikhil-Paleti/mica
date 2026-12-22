import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TreeHarness from "./fixtures/TreeHarness.svelte";

describe("TreeRow", () => {
  it("folds and unfolds with its button", async () => {
    render(TreeHarness);
    const fold = screen.getByRole("button", { name: "Sub-tasks of ENG-4" });
    expect(fold).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Capture a trace")).toBeTruthy();
    await userEvent.setup().click(fold);
    expect(fold).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Capture a trace")).toBeNull();
    expect(screen.getByText("expanded false")).toBeTruthy();
  });

  it("tells ontoggle its new state, and takes a dragId for a ListDrag", async () => {
    const onfold = vi.fn();
    const { container } = render(TreeHarness, { props: { onfold } });
    expect(container.querySelector("li")).toHaveAttribute(
      "data-drag-id",
      "ENG-4",
    );
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Sub-tasks of ENG-4" }));
    expect(onfold).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("indents children and gives leaves no fold button", () => {
    const { container } = render(TreeHarness);
    const rows = container.querySelectorAll<HTMLElement>("li");
    expect(rows[0]!.style.getPropertyValue("--depth")).toBe("0");
    expect(rows[1]!.style.getPropertyValue("--depth")).toBe("1");
    expect(screen.getAllByRole("button", { name: /Sub-tasks/ })).toHaveLength(
      1,
    );
    expect(rows[1]!.querySelector(".leaf")).toBeTruthy();
  });

  it("folds with Left, unfolds with Right, and Left on a child goes up", async () => {
    const onopen = vi.fn();
    render(TreeHarness, { props: { onopen } });
    const user = userEvent.setup();
    const child = screen.getByRole("button", { name: "Capture a trace" });
    child.focus();
    await user.keyboard("{ArrowLeft}");
    const parent = screen.getByRole("button", {
      name: "Draft the onboarding guide",
    });
    expect(parent).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.queryByText("Capture a trace")).toBeNull();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Capture a trace")).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(onopen).toHaveBeenCalledWith("ENG-4");
  });
});
