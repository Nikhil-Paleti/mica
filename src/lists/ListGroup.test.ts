import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { describe, expect, it } from "vitest";
import ListGroup from "./ListGroup.svelte";

const rows = createRawSnippet(() => ({
  render: () => `<li>Opaque issue panel</li>`,
}));

describe("ListGroup", () => {
  it("folds its rows away from the header and back", async () => {
    render(ListGroup, {
      props: { title: "In progress", count: 1, children: rows },
    });
    const toggle = screen.getByRole("button", { name: /In progress/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Opaque issue panel")).toBeTruthy();
    const user = userEvent.setup();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByText("Opaque issue panel")).toBeNull(),
    );
    await user.click(toggle);
    expect(screen.getByText("Opaque issue panel")).toBeTruthy();
  });

  it("starts collapsed when asked, and has no toggle when not collapsible", () => {
    render(ListGroup, {
      props: { title: "Done", collapsed: true, children: rows },
    });
    expect(screen.queryByText("Opaque issue panel")).toBeNull();
    render(ListGroup, {
      props: { title: "Today", collapsible: false, children: rows },
    });
    expect(screen.queryByRole("button", { name: /Today/ })).toBeNull();
    expect(screen.getByText("Opaque issue panel")).toBeTruthy();
  });

  it("draws rows alone with no header when it has no title", () => {
    render(ListGroup, { props: { children: rows, collapsed: true } });
    expect(document.querySelector(".mica-list-group-head")).toBeNull();
    expect(screen.getByText("Opaque issue panel")).toBeTruthy();
  });
});
