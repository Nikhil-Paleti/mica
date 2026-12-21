import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import SplitHarness from "./fixtures/SplitHarness.svelte";

// jsdom's window is 1024px wide: below the default 1400, so a Sheet.
// dockFrom={800} puts the panel beside the content instead.
afterEach(() => {
  document.body.innerHTML = "";
});

async function openIt(props = {}) {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(SplitHarness, { props });
  await user.click(screen.getByRole("button", { name: "Open" }));
  return user;
}

describe("SplitView and SidePanel beside the content", () => {
  it("opens the panel beside the content, not as a dialog", async () => {
    await openIt({ dockFrom: 800 });
    expect(screen.queryByRole("dialog")).toBeNull();
    const panel = screen.getByRole("complementary", {
      name: "ENG-41 Opaque panel",
    });
    expect(panel.closest(".mica-split-view")).toHaveClass("open");
    expect(screen.getByRole("button", { name: "Open" })).toBeTruthy();
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Title" })).toHaveFocus(),
    );
  });

  it("opens as a Sheet when it has no room for the panel and the content", async () => {
    // A 600px SplitView, as in a narrow window or a box on the page: the
    // default panel (320 at least) and content (400) don't both fit.
    const box = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains("mica-split-view")
          ? new DOMRect(0, 0, 600, 900)
          : box.call(this);
      },
    );
    await openIt({ dockFrom: 800 });
    expect(screen.getByRole("dialog")).toBeTruthy();
    vi.restoreAllMocks();
  });

  it("closes from its close button and from Escape, and says so", async () => {
    const onclose = vi.fn();
    const user = await openIt({ dockFrom: 800, onclose });
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(screen.queryByRole("complementary")).toBeNull();
    expect(onclose).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Open" })).toHaveFocus(),
    );

    await user.click(screen.getByRole("button", { name: "Open" }));
    await user.keyboard("{Escape}");
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    expect(onclose).toHaveBeenCalledTimes(2);
  });

  it("leaves focus where it was with focusOnOpen off", async () => {
    await openIt({ dockFrom: 800, focusOnOpen: false });
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("resizes from its handle with the arrow keys, Home and End", async () => {
    // jsdom lays nothing out: give the split view a 1600px box.
    const box = HTMLElement.prototype.getBoundingClientRect;
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        return this.classList.contains("mica-split-view")
          ? new DOMRect(0, 0, 1600, 900)
          : box.call(this);
      },
    );
    const user = await openIt({ dockFrom: 800, focusOnOpen: false });
    const handle = screen.getByRole("separator", { name: "Resize panel" });
    expect(handle).toHaveAttribute("aria-valuenow", "480");
    handle.focus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByTestId("width")).toHaveTextContent("496");
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(screen.getByTestId("width")).toHaveTextContent("432");
    await user.keyboard("{Home}");
    expect(screen.getByTestId("width")).toHaveTextContent("320");
    expect(handle).toHaveAttribute("aria-valuenow", "320");
    // End is the widest it may be: maxWidth, as 1600px leaves the content room.
    await user.keyboard("{End}");
    expect(screen.getByTestId("width")).toHaveTextContent("960");
    vi.restoreAllMocks();
  });

  it("has no handle while the panel is closed", () => {
    render(SplitHarness, { props: { dockFrom: 800 } });
    expect(screen.queryByRole("separator")).toBeNull();
  });
});

describe("SidePanel below the docking width", () => {
  it("opens as a Sheet over the content", async () => {
    const onclose = vi.fn();
    const user = await openIt({ onclose });
    const sheet = await screen.findByRole("dialog", {
      name: "ENG-41 Opaque panel",
    });
    expect(sheet).toHaveClass("mica-sheet");
    expect(screen.queryByRole("separator")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByTestId("state")).toHaveTextContent("closed");
    await waitFor(() => expect(onclose).toHaveBeenCalledOnce());
  });
});
