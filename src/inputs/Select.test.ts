import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Select from "./Select.svelte";

const statuses = [
  { value: "backlog", label: "Backlog", hint: "1" },
  { value: "todo", label: "Todo", hint: "2" },
  { value: "progress", label: "In progress", hint: "3" },
  { value: "review", label: "In review", hint: "4", disabled: true },
  { value: "done", label: "Done", hint: "5" },
];

function setup(props: Record<string, unknown> = {}) {
  const onchange = vi.fn();
  // An open list is modal: the page behind it ignores the pointer.
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  render(Select<string>, {
    props: { options: statuses, label: "Status", onchange, ...props },
  });
  const trigger = screen.getByRole(props.searchable ? "button" : "combobox");
  return { user, onchange, trigger };
}

const closed = () =>
  waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
const highlighted = () =>
  document.querySelector<HTMLElement>("[role='option'][data-highlighted]");

describe("Select", () => {
  it("shows the placeholder, then the chosen label", () => {
    const { trigger } = setup();
    expect(trigger).toHaveTextContent("Select…");
    expect(trigger).toHaveAccessibleName("Status");
  });

  it("opens on click with the current value highlighted", async () => {
    const { user, trigger } = setup({ value: "progress" });
    expect(trigger).toHaveTextContent("In progress");
    expect(trigger).toHaveAccessibleName("Status: In progress");
    await user.click(trigger);
    await screen.findByRole("listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    await waitFor(() => expect(highlighted()).toHaveTextContent("In progress"));
    expect(screen.getByRole("option", { name: /In progress/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("picks with arrows and Enter, skipping disabled options", async () => {
    const { user, trigger, onchange } = setup({ value: "progress" });
    await user.click(trigger);
    await waitFor(() => expect(highlighted()).toHaveTextContent("In progress"));
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onchange).toHaveBeenCalledWith("done");
    await closed();
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(trigger).toHaveTextContent("Done");
  });

  it("picks by hint key", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await screen.findByRole("listbox");
    await user.keyboard("2");
    expect(onchange).toHaveBeenCalledWith("todo");
    await closed();
  });

  it("moves by typing the start of a label", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await screen.findByRole("listbox");
    await user.keyboard("in");
    await waitFor(() => expect(highlighted()).toHaveTextContent("In progress"));
    await user.keyboard("{Enter}");
    expect(onchange).toHaveBeenCalledWith("progress");
  });

  it("closes on Escape without changing the value", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await screen.findByRole("listbox");
    await user.keyboard("{Escape}");
    await closed();
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(onchange).not.toHaveBeenCalled();
  });

  it("closes on a click outside", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await screen.findByRole("listbox");
    await user.pointer({
      keys: "[MouseLeft]",
      target: document.body,
      coords: { clientX: 600, clientY: 500 },
    });
    await closed();
  });

  it("opens from the keyboard with ArrowDown, and on the last option with ArrowUp", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(await screen.findByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await closed();
    trigger.focus();
    await user.keyboard("{ArrowUp}");
    await waitFor(() => expect(highlighted()).toHaveTextContent("Done"));
  });

  it("filters when searchable", async () => {
    const { user, trigger, onchange } = setup({ searchable: true });
    await user.click(trigger);
    const search = await screen.findByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    await user.keyboard("don");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onchange).toHaveBeenCalledWith("done");
    await waitFor(() => expect(search).not.toBeInTheDocument());
  });

  it("opens a searchable list without scrolling the page to it", async () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    const { user, trigger } = setup({ searchable: true, value: "done" });
    await user.click(trigger);
    const search = await screen.findByRole("combobox");
    await waitFor(() => expect(search).toHaveFocus());
    expect(scroll).not.toHaveBeenCalled();
    scroll.mockRestore();
  });

  it("does not open when disabled", async () => {
    const { user, trigger } = setup({ disabled: true });
    await user.click(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
