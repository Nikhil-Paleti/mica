import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import AccordionHarness from "./fixtures/AccordionHarness.svelte";

describe("Accordion", () => {
  it("titles are buttons inside headings that open one item at a time", async () => {
    render(AccordionHarness);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(4);
    const sync = screen.getByRole("button", { name: "Sync" });
    expect(sync).toHaveAttribute("aria-expanded", "false");
    const user = userEvent.setup();
    await user.click(sync);
    expect(sync).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Body of sync")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Sync" })).toHaveTextContent(
      "Body of sync",
    );
    await user.click(screen.getByRole("button", { name: "Offline" }));
    expect(screen.getByText("open offline")).toBeTruthy();
    await waitFor(() => expect(screen.queryByText("Body of sync")).toBeNull());
    await user.click(screen.getByRole("button", { name: "Offline" }));
    expect(screen.getByText("open none")).toBeTruthy();
  });

  it("lets several open with multiple, and arrows skip the disabled title", async () => {
    render(AccordionHarness, { props: { multiple: true } });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Sync" }));
    await user.click(screen.getByRole("button", { name: "Offline" }));
    expect(screen.getByText("open sync,offline")).toBeTruthy();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "Export" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Teams" })).toBeDisabled();
  });
});
