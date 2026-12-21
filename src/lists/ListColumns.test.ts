import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ColumnsHarness from "./fixtures/ColumnsHarness.svelte";
import ContentColumnsHarness from "./fixtures/ContentColumnsHarness.svelte";

// jsdom lays nothing out: give the list a box of the width under test.
function listWidth(px: number) {
  const box = HTMLElement.prototype.getBoundingClientRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      return this.classList.contains("mica-list-columns")
        ? new DOMRect(0, 0, px, 400)
        : box.call(this);
    },
  );
}

afterEach(() => vi.restoreAllMocks());

const header = () =>
  document.querySelector(".mica-list-columns-head") as HTMLElement;

describe("ListColumns and ColumnRow", () => {
  it("lines up a header and every row on one grid", () => {
    listWidth(1400);
    render(ColumnsHarness);
    expect(header()).toHaveAttribute("aria-hidden", "true");
    const labels = [...header().children].map((label) => label.textContent);
    // A column can draw its own header cell.
    expect(header().querySelector("b")).toHaveTextContent("When");
    expect(labels).toEqual(["", "ID", "Title", "Project", "When"]);
    const row = screen
      .getByRole("button", { name: "Opaque panel" })
      .closest("li")!;
    const template = row.style.getPropertyValue("--row-columns");
    expect(template).toBe("20px 64px minmax(0, 1fr) 120px 64px");
    expect(
      (header().parentElement as HTMLElement).style.getPropertyValue(
        "--columns",
      ),
    ).toBe(template);
    expect(row.querySelectorAll(".mica-column-row-cell")).toHaveLength(5);
  });

  it("drops a column while the list is narrower than its hideBelow", () => {
    listWidth(900);
    render(ColumnsHarness);
    expect(header().textContent).not.toContain("Project");
    const row = screen
      .getByRole("button", { name: "Opaque panel" })
      .closest("li")!;
    expect(row.querySelector('[data-column="project"]')).toBeNull();
    expect(row.style.getPropertyValue("--row-columns")).toBe(
      "20px 64px minmax(0, 1fr) 64px",
    );
  });

  it("opens from the main column, with controls in other cells pressed on their own", async () => {
    const onopen = vi.fn();
    const ondone = vi.fn();
    render(ColumnsHarness, { props: { onopen, ondone } });
    const user = userEvent.setup();
    const open = screen.getByRole("button", { name: "Opaque panel" });
    expect(open).toHaveAttribute("aria-current", "true");
    expect(open.closest("li")).toHaveClass("current");
    expect(open.closest("li")!.dataset.id).toBe("41");
    await user.click(open);
    expect(onopen).toHaveBeenCalledWith("41");
    await user.click(screen.getByRole("button", { name: "Done 42" }));
    expect(ondone).toHaveBeenCalledWith("42");
    expect(onopen).toHaveBeenCalledOnce();
  });

  it("folds a tree with its button and the arrow keys, children stepped in", async () => {
    const onparent = vi.fn();
    render(ColumnsHarness, { props: { onparent } });
    const user = userEvent.setup();
    const fold = screen.getByRole("button", { name: "Subtasks of ENG-50" });
    expect(fold).toHaveAttribute("aria-expanded", "true");
    const child = screen.getByRole("button", { name: "Child" });
    const cell = child.closest(".mica-column-row-cell") as HTMLElement;
    expect(cell.style.getPropertyValue("--depth")).toBe("1");
    expect(screen.getByRole("button", { name: "In ENG-50" })).toBeTruthy();
    child.focus();
    await user.keyboard("{ArrowLeft}");
    expect(onparent).toHaveBeenCalledOnce();
    screen.getByRole("button", { name: "Parent" }).focus();
    await user.keyboard("{ArrowLeft}");
    expect(fold).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Child" })).toBeNull();
    await user.click(fold);
    expect(fold).toHaveAttribute("aria-expanded", "true");
  });

  it("puts the list's sticky group headers below its own header", () => {
    render(ColumnsHarness);
    expect(
      (header().parentElement as HTMLElement).style.getPropertyValue(
        "--mica-list-sticky-top",
      ),
    ).toBe("var(--mica-control-lg)");
  });

  it("ends text too long for a side column in an ellipsis", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "ColumnRow.svelte"), "utf8");
    const cell = source.match(/\.mica-column-row-cell \{([^}]*)\}/)![1]!;
    expect(cell).toContain("text-overflow: ellipsis;");
    expect(cell).toContain("white-space: nowrap;");
    // A flex cell can't put an ellipsis on its text; only the main cell is one.
    expect(cell).not.toContain("display: flex");
  });

  describe('a width: "content" column', () => {
    // jsdom lays nothing out: while let out to its full width, a cell is
    // 8px a letter.
    function textWidths() {
      vi.spyOn(
        HTMLElement.prototype,
        "getBoundingClientRect",
      ).mockImplementation(function (this: HTMLElement) {
        const out = this.closest("[data-measuring]") !== null;
        const width = out ? (this.textContent ?? "").trim().length * 8 : 0;
        return new DOMRect(0, 0, width, 20);
      });
    }
    const template = () =>
      (header().parentElement as HTMLElement).style.getPropertyValue(
        "--columns",
      );

    it("fits its widest cell or header", () => {
      textWidths();
      render(ContentColumnsHarness, { projects: ["mica", "infrastructure"] });
      expect(template()).toBe("minmax(0, 1fr) 112px");
      expect(document.querySelector("[data-measuring]")).toBeNull();
    });

    it("is never narrower than its header", () => {
      textWidths();
      render(ContentColumnsHarness, { projects: ["a", "b"] });
      // "Project" is 7 letters.
      expect(template()).toBe("minmax(0, 1fr) 56px");
    });

    it("grows no wider than its maxWidth", () => {
      textWidths();
      render(ContentColumnsHarness, {
        projects: ["infrastructure"],
        maxWidth: "6rem",
      });
      expect(template()).toBe("minmax(0, 1fr) min(112px, 6rem)");
    });

    it("measures again when its rows change", async () => {
      textWidths();
      const view = render(ContentColumnsHarness, { projects: ["mica"] });
      expect(template()).toBe("minmax(0, 1fr) 56px");
      await view.rerender({ projects: ["mica", "infrastructure"] });
      await new Promise((done) => requestAnimationFrame(() => done(null)));
      await Promise.resolve();
      expect(template()).toBe("minmax(0, 1fr) 112px");
    });
  });
});
