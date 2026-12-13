import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DisclosureHarness from "./fixtures/DisclosureHarness.svelte";

describe("CardDisclosure", () => {
  it("opens a list of sub-items under the bar", async () => {
    render(DisclosureHarness);
    const bar = screen.getByRole("button", { name: /1 of 3 done/ });
    expect(bar).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("list")).toBeNull();
    await userEvent.setup().click(bar);
    expect(bar).toHaveAttribute("aria-expanded", "true");
    const list = screen.getByRole("list", { name: "Sub-tasks of ENG-4" });
    expect(bar).toHaveAttribute("aria-controls", list.id);
    expect(list.querySelectorAll("li")).toHaveLength(3);
  });

  it("ticks items inline and the count follows", async () => {
    render(DisclosureHarness, { props: { open: true } });
    const user = userEvent.setup();
    await user.click(
      screen.getByRole("checkbox", { name: "Done: Fix broken links" }),
    );
    expect(screen.getByText("2 of 3 done")).toBeTruthy();
    await user.click(
      screen.getByRole("checkbox", { name: "Done: Write up the numbers" }),
    );
    expect(
      screen.getByText("3 of 3 done").closest(".mica-progress-count"),
    ).toHaveClass("finished");
  });

  it("is just the bar when there is nothing to open", () => {
    render(DisclosureHarness);
    expect(screen.getByText("2 of 2 done")).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(1);
  });
});
