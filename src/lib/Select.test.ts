import { render, screen } from "@testing-library/svelte";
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
  const user = userEvent.setup();
  render(Select<string>, {
    props: { options: statuses, label: "Status", onchange, ...props },
  });
  const trigger = screen.getByRole("button");
  return { user, onchange, trigger };
}

describe("Select", () => {
  it("shows the placeholder, then the chosen label", () => {
    setup();
    expect(screen.getByRole("button")).toHaveTextContent("Select…");
  });

  it("opens on click with the current value active", async () => {
    const { user, trigger } = setup({ value: "progress" });
    expect(trigger).toHaveTextContent("In progress");
    await user.click(trigger);
    const list = screen.getByRole("listbox");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(list).toHaveFocus();
    const active = document.getElementById(
      list.getAttribute("aria-activedescendant")!,
    );
    expect(active).toHaveTextContent("In progress");
  });

  it("picks with arrows and Enter, skipping disabled options", async () => {
    const { user, trigger, onchange } = setup({ value: "progress" });
    await user.click(trigger);
    await user.keyboard("{ArrowDown}{Enter}");
    expect(onchange).toHaveBeenCalledWith("done");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveTextContent("Done");
  });

  it("picks by hint key", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await user.keyboard("2");
    expect(onchange).toHaveBeenCalledWith("todo");
  });

  it("moves by typing the start of a label", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await user.keyboard("in{Enter}");
    expect(onchange).toHaveBeenCalledWith("progress");
  });

  it("closes on Escape without changing the value", async () => {
    const { user, trigger, onchange } = setup();
    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(trigger).toHaveFocus();
    expect(onchange).not.toHaveBeenCalled();
  });

  it("closes on a click outside", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.click(document.body);
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("opens from the keyboard with ArrowDown", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("filters when searchable", async () => {
    const { user, trigger, onchange } = setup({ searchable: true });
    await user.click(trigger);
    const search = screen.getByRole("combobox");
    expect(search).toHaveFocus();
    await user.keyboard("don");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await user.keyboard("{Enter}");
    expect(onchange).toHaveBeenCalledWith("done");
  });

  it("does not open when disabled", async () => {
    const { user, trigger } = setup({ disabled: true });
    await user.click(trigger);
    expect(screen.queryByRole("listbox")).toBeNull();
  });
});
