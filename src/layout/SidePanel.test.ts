import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { afterEach, describe, expect, it, vi } from "vitest";
import SidePanel from "./SidePanel.svelte";

const text = (words: string) =>
  createRawSnippet(() => ({ render: () => `<p>${words}</p>` }));

afterEach(() => {
  document.body.innerHTML = "";
});

// Outside a SplitView there is nothing to dock beside, so it is a Sheet.
describe("SidePanel on its own", () => {
  it("opens as a Sheet named by its title, with its body and footer", async () => {
    render(SidePanel, {
      props: {
        open: true,
        title: "Details",
        children: text("Due Friday"),
        footer: text("Saved"),
      },
    });
    const sheet = await screen.findByRole("dialog", { name: "Details" });
    expect(sheet).toHaveClass("mica-sheet");
    expect(sheet).toHaveTextContent("Due Friday");
    expect(sheet).toHaveTextContent("Saved");
  });

  it("is named by label without a title, and closes from its button", async () => {
    const onclose = vi.fn();
    render(SidePanel, {
      props: {
        open: true,
        label: "Filters",
        closeLabel: "Done",
        onclose,
        children: text("Status"),
      },
    });
    await screen.findByRole("dialog", { name: "Filters" });
    await userEvent
      .setup({ pointerEventsCheck: 0 })
      .click(screen.getByRole("button", { name: "Done" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(onclose).toHaveBeenCalledOnce());
  });

  it("draws nothing while closed", () => {
    render(SidePanel, { props: { title: "Details", children: text("Body") } });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByText("Body")).toBeNull();
  });
});
