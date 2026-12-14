import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import Select from "../inputs/Select.svelte";
import MenuHarness from "./fixtures/MenuHarness.svelte";

// Apps listen for single-key shortcuts on document or window. While a mica
// layer is open, the keys it uses must not reach those listeners.
function listen() {
  const onDocument = vi.fn();
  const onWindow = vi.fn();
  document.addEventListener("keydown", onDocument);
  window.addEventListener("keydown", onWindow);
  cleanups.push(() => {
    document.removeEventListener("keydown", onDocument);
    window.removeEventListener("keydown", onWindow);
  });
  return { onDocument, onWindow };
}
const cleanups: (() => void)[] = [];
afterEach(() => cleanups.splice(0).forEach((fn) => fn()));

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Bravo" },
  { value: "c", label: "Charlie" },
];

describe("open layers keep their keys", () => {
  it("Select: typeahead, arrows, Enter and Escape stay inside", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(Select<string>, { props: { options, label: "Pick" } });
    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("listbox");
    const { onDocument, onWindow } = listen();
    await user.keyboard("c{ArrowDown}{ArrowUp}{Enter}");
    await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    expect(onDocument).not.toHaveBeenCalled();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it("Select: search typing stays inside", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(Select<string>, {
      props: { options, label: "Pick", searchable: true },
    });
    await user.click(screen.getByRole("button"));
    const search = await screen.findByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    const { onDocument } = listen();
    await user.keyboard("br");
    expect(search).toHaveValue("br");
    expect(onDocument).not.toHaveBeenCalled();
  });

  it("Select: shortcut chords with Cmd or Ctrl still reach the app", async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(Select<string>, { props: { options, label: "Pick" } });
    await user.click(screen.getByRole("combobox"));
    await screen.findByRole("listbox");
    const { onDocument } = listen();
    await user.keyboard("{Meta>}k{/Meta}");
    expect(onDocument).toHaveBeenCalled();
  });

  it("Select: arrow keys that open it from the trigger stay inside", async () => {
    const user = userEvent.setup();
    render(Select<string>, { props: { options, label: "Pick" } });
    screen.getByRole("combobox").focus();
    const { onDocument } = listen();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    expect(onDocument).not.toHaveBeenCalled();
  });

  it("Menu: typeahead, arrows and Escape stay inside", async () => {
    const user = userEvent.setup();
    render(MenuHarness, {
      props: {
        items: [
          { label: "Duplicate", onselect: () => {} },
          { label: "Delete", onselect: () => {} },
        ],
      },
    });
    await user.click(screen.getByRole("button"));
    const menu = await screen.findByRole("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );
    const { onDocument, onWindow } = listen();
    await user.keyboard("d{ArrowDown}{ArrowUp}{Escape}");
    expect(onDocument).not.toHaveBeenCalled();
    expect(onWindow).not.toHaveBeenCalled();
  });

  it("Menu: shortcut chords with Cmd, Ctrl or Alt still reach the app", async () => {
    const user = userEvent.setup();
    render(MenuHarness, {
      props: { items: [{ label: "Duplicate", onselect: () => {} }] },
    });
    await user.click(screen.getByRole("button"));
    const menu = await screen.findByRole("menu");
    await waitFor(() =>
      expect(menu).toContainElement(document.activeElement as HTMLElement),
    );
    const { onWindow } = listen();
    await user.keyboard("{Meta>}k{/Meta}{Control>}k{/Control}");
    expect(onWindow).toHaveBeenCalledTimes(4);
  });

  it("Menu: arrow keys that open it from the trigger stay inside", async () => {
    const user = userEvent.setup();
    render(MenuHarness, {
      props: { items: [{ label: "Duplicate", onselect: () => {} }] },
    });
    screen.getByRole("button").focus();
    const { onDocument } = listen();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(onDocument).not.toHaveBeenCalled();
  });
});
