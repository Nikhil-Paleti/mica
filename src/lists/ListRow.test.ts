import { render, screen, waitFor } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import FieldRowHarness from "./fixtures/FieldRowHarness.svelte";
import ListHarness from "./fixtures/ListHarness.svelte";
import MenuRowHarness from "./fixtures/MenuRowHarness.svelte";

describe("ListRow", () => {
  it("opens from its main text, with leading controls pressed on their own", async () => {
    const onopen = vi.fn();
    const ondone = vi.fn();
    render(ListHarness, { props: { onopen, ondone } });
    const user = userEvent.setup();
    const open = screen.getByRole("button", { name: "Opaque panel" });
    await user.click(open);
    expect(onopen).toHaveBeenCalledWith("41");
    await user.click(screen.getByRole("button", { name: "Done 41" }));
    expect(ondone).toHaveBeenCalledWith("41");
    expect(onopen).toHaveBeenCalledOnce();
  });

  it("is a link with href and plain text with neither", () => {
    render(ListHarness);
    expect(screen.getByRole("link", { name: "Glass dropdowns" })).toBeTruthy();
    expect(screen.getByText("Static row").tagName).toBe("SPAN");
  });
});

describe("ListRow states and attributes", () => {
  it("passes data- attributes to the row element", () => {
    render(ListHarness);
    const row = screen
      .getByRole("link", { name: "Glass dropdowns" })
      .closest("li")!;
    expect(row.dataset.id).toBe("42");
    expect(row.dataset.kind).toBe("issue");
  });

  it("marks the current row with aria-current and a selected one without", () => {
    render(ListHarness);
    const current = screen.getByRole("link", { name: "Glass dropdowns" });
    expect(current).toHaveAttribute("aria-current", "true");
    expect(current.closest("li")).toHaveClass("current");
    const picked = screen.getByRole("button", { name: "Picked row" });
    expect(picked).not.toHaveAttribute("aria-current");
    expect(picked.closest("li")).toHaveClass("selected");
    expect(picked.closest("li")).not.toHaveClass("current");
  });

  it("puts a field in the row's text without a link or button around it", () => {
    render(ListHarness);
    const field = screen.getByRole("textbox", { name: "Rename" });
    expect(field.closest(".mica-row-open-text")?.tagName).toBe("SPAN");
  });
});

describe("ListRow with quiet fields", () => {
  it("puts no link or button around a field", () => {
    render(FieldRowHarness);
    const fields = [
      screen.getByRole("combobox", { name: "Size: Small" }),
      screen.getByRole("button", { name: "Due date" }),
      screen.getByRole("button", { name: /^First day: / }),
      screen.getByRole("button", { name: /^Last day: / }),
    ];
    for (const field of fields) {
      expect(field.parentElement?.tagName).toBe("SPAN");
      expect(field.parentElement!.closest("a, button")).toBeNull();
    }
    // The fields and the action are the only stops for the keyboard.
    expect(document.querySelectorAll("li :is(a, button)")).toHaveLength(5);
  });

  it("shows what an empty field is for", () => {
    render(FieldRowHarness);
    expect(screen.getByRole("button", { name: "Due date" })).toHaveTextContent(
      "Add due date",
    );
  });
});

describe("ListRow with actions on its second line", () => {
  it("runs the action alone, by pointer and by keyboard", async () => {
    const onadd = vi.fn();
    render(FieldRowHarness, { props: { onadd } });
    const user = userEvent.setup();
    const action = screen.getByRole("button", { name: "Add time" });
    await user.click(action);
    expect(onadd).toHaveBeenCalledOnce();
    screen.getByRole("button", { name: /^Last day: / }).focus();
    await user.tab();
    expect(action).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onadd).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("ListRow as a menu's trigger", () => {
  it("opens the menu from the row's button, which says so", async () => {
    const onpick = vi.fn();
    render(MenuRowHarness, { props: { onpick } });
    const button = screen.getByRole("button", { name: "Add labels" });
    expect(button).toHaveAttribute("aria-haspopup", "menu");
    expect(button).toHaveAttribute("aria-expanded", "false");
    const row = button.closest("li")!;
    expect(row).toHaveClass("interactive");
    expect(row).not.toHaveAttribute("aria-haspopup");
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    await user.click(await screen.findByRole("menuitem", { name: "Blue" }));
    expect(onpick).toHaveBeenCalledWith("Blue");
  });

  it("opens and picks from the keyboard, and takes the focus back", async () => {
    const onpick = vi.fn();
    render(MenuRowHarness, { props: { onpick } });
    const user = userEvent.setup();
    await user.tab();
    const button = screen.getByRole("button", { name: "Add labels" });
    expect(button).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    const first = await screen.findByRole("menuitem", { name: "Red" });
    await waitFor(() => expect(first).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(onpick).toHaveBeenCalledWith("Red");
    await waitFor(() => expect(button).toHaveFocus());
  });
});

describe("ListGroup", () => {
  it("is a named section whose header folds it", async () => {
    render(ListHarness);
    const region = screen.getByRole("region", { name: "In progress" });
    const toggle = screen.getByRole("button", { name: /In progress/ });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(region.querySelectorAll("li")).toHaveLength(3);
    await userEvent.setup().click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("can be fixed open", () => {
    render(ListHarness);
    expect(screen.queryByRole("button", { name: /Notes/ })).toBeNull();
    expect(screen.getByRole("region", { name: "Notes" })).toBeTruthy();
  });

  it("centres the leading icon on two lines, as a Material 3 list item", () => {
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "ListRow.svelte"),
      "utf8",
    );
    expect(css).not.toContain("align-self: flex-start");
    const row = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "RowCore.svelte"),
      "utf8",
    );
    expect(row).toContain("min-height: var(--mica-list-item-two-line);");
  });

  it("has Material's segmented shapes: 4 inside, 12 hovered, 16 at the ends and selected", () => {
    const css = readFileSync(
      join(dirname(fileURLToPath(import.meta.url)), "RowCore.svelte"),
      "utf8",
    );
    /** The declarations of a rule, by its selector. */
    const rule = (selector: string) => {
      const start = css.indexOf(`    ${selector} {`);
      expect(start, selector).toBeGreaterThan(-1);
      return css.slice(start, css.indexOf("}", start));
    };
    expect(rule("li")).toContain(
      "border-radius: var(--row-corner, var(--mica-shape-extra-small));",
    );
    expect(rule("li:not(:last-child)")).toContain("margin-bottom: 2px;");
    for (const end of ["li:first-child", "li:last-child"])
      expect(rule(end)).toContain("var(--mica-shape-large)");
    expect(rule(".interactive:hover:not(.selected, .current)")).toContain(
      "--row-corner: var(--mica-shape-medium);",
    );
    expect(rule(".selected,\n    .current")).toContain(
      "--row-corner: var(--mica-shape-large);",
    );
  });
});
