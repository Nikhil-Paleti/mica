import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it, vi } from "vitest";
import { iconPath } from "../icons";
import TextField from "./TextField.svelte";
import HighlightFieldHarness from "./fixtures/HighlightFieldHarness.svelte";
import TextFieldSlotsHarness from "./fixtures/TextFieldSlotsHarness.svelte";
import TextFieldHarness from "./fixtures/TextFieldHarness.svelte";

describe("TextField", () => {
  it("is a labelled text input that binds its value", async () => {
    render(TextFieldHarness);
    const input = screen.getByRole("textbox", { name: "Title" });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("placeholder", "Issue title");
    await userEvent.setup().type(input, "Fix menus");
    expect(screen.getByTestId("echo")).toHaveTextContent("Fix menus");
  });

  it("types in Google Sans Code with mono", () => {
    render(TextField, { props: { label: "Prefix", mono: true } });
    const input = screen.getByRole("textbox", { name: "Prefix" });
    expect(input.closest(".mica-text-field-box")).toHaveClass("mono");
    render(TextField, { props: { label: "Name" } });
    const plain = screen.getByRole("textbox", { name: "Name" });
    expect(plain.closest(".mica-text-field-box")).not.toHaveClass("mono");
  });

  it("grows over a hidden copy of its text", async () => {
    const { container } = render(TextField, {
      props: {
        label: "Title",
        multiline: true,
        grow: true,
        placeholder: "New",
      },
    });
    const copy = container.querySelector(".mica-text-field-mirror")!;
    expect(copy).toHaveTextContent("New");
    expect(copy).toHaveAttribute("aria-hidden", "true");
    const field = screen.getByRole("textbox", { name: "Title" });
    await userEvent.setup().type(field, "One{Enter}Two");
    expect(copy.textContent).toBe("One\nTwo\u200b");
    expect(container.querySelector(".marked")).toBeNull();
  });

  it("still colors what is highlighted while it grows", () => {
    const { container } = render(TextField, {
      props: {
        label: "Title",
        multiline: true,
        grow: true,
        value: "Call #work",
        highlight: [{ start: 5, end: 10, color: "blue" }],
      },
    });
    expect(container.querySelector(".marked")).toBeTruthy();
    expect(container.querySelector(".mica-text-field-mark")).toHaveTextContent(
      "#work",
    );
  });

  it("reads as plain text with quiet, still a labelled field", () => {
    render(TextField, {
      props: { label: "Title", hideLabel: true, quiet: true, value: "Shed" },
    });
    const field = screen.getByRole("textbox", { name: "Title" });
    expect(field.closest(".mica-text-field-box")).toHaveClass("quiet");
  });

  it("draws a search field's x as mica's close icon, in the icon color", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "./TextField.svelte"), "utf8");
    const rule = source.match(
      /\n    input::-webkit-search-cancel-button \{([^}]*)\}/,
    )![1]!;
    expect(rule).toContain("appearance: none;");
    expect(rule).toContain("background: var(--mica-on-surface-variant);");
    expect(rule).toContain(`d='${iconPath("close")}'`);
  });

  it("gives an empty search field's placeholder the x's room", () => {
    const here = dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(join(here, "./TextField.svelte"), "utf8");
    expect(source).toMatch(
      /:placeholder-shown\)::-webkit-search-cancel-button \{\s*display: none;/,
    );
  });

  it("describes the field with its help text", () => {
    render(TextFieldHarness, { props: { description: "Short and plain" } });
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Short and plain",
    );
  });

  it("marks errors invalid and reads them in place of the help text", () => {
    render(TextFieldHarness, {
      props: { description: "Short and plain", error: "Add a title" },
    });
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Add a title");
    expect(screen.queryByText("Short and plain")).toBeNull();
  });

  it("passes disabled and required to the input", () => {
    render(TextFieldHarness, { props: { disabled: true, required: true } });
    const input = screen.getByRole("textbox", { name: "Title" });
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
  });

  it("keeps a hidden label as the name", () => {
    render(TextFieldHarness, { props: { hideLabel: true } });
    expect(screen.getByRole("textbox", { name: "Title" })).toBeInTheDocument();
  });

  it("renders a textarea when multiline", async () => {
    render(TextFieldHarness, { props: { multiline: true } });
    const area = screen.getByRole("textbox", { name: "Notes" });
    expect(area.tagName).toBe("TEXTAREA");
    await userEvent.setup().type(area, "line one");
    expect(screen.getByTestId("echo")).toHaveTextContent("line one");
  });

  it("takes other input types", () => {
    render(TextField, { props: { label: "Email", type: "email" } });
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "type",
      "email",
    );
  });
});

describe("TextField highlight", () => {
  it("draws the value with the app's marks under the real field", async () => {
    const { container } = render(HighlightFieldHarness);
    const input = screen.getByRole("textbox", { name: "Quick add" });
    const mirror = container.querySelector(
      ".mica-text-field-mirror",
    ) as HTMLElement;
    expect(mirror.getAttribute("aria-hidden")).toBe("true");
    expect(mirror.textContent).toBe("Ship !high #ui");
    // One span holds every run, so the flex mirror keeps the spaces between marks.
    expect(mirror.childNodes).toHaveLength(1);
    expect(mirror.firstElementChild).toHaveClass("mica-text-field-runs");
    const priority = mirror.querySelector('[data-kind="priority"]');
    expect(priority?.textContent).toBe("!high");
    expect((priority as HTMLElement).style.getPropertyValue("--hue")).toBe(
      "var(--mica-label-red)",
    );

    const user = userEvent.setup();
    await user.type(input, " @mica #bug");
    expect(mirror.textContent).toBe("Ship !high #ui @mica #bug");
    expect(
      [...mirror.querySelectorAll('[data-kind="label"]')].map(
        (el) => el.textContent,
      ),
    ).toEqual(["#ui", "#bug"]);
    // The app's own oninput still runs.
    expect(screen.getByTestId("typed")).toHaveTextContent("11");
  });

  it("follows the field when it scrolls", async () => {
    const { container } = render(HighlightFieldHarness);
    const input = screen.getByRole("textbox") as HTMLInputElement;
    const mirror = container.querySelector(
      ".mica-text-field-mirror",
    ) as HTMLElement;
    input.scrollLeft = 40;
    input.dispatchEvent(new Event("scroll"));
    expect(mirror.scrollLeft).toBe(40);
  });

  it("works in a multiline field", () => {
    const { container } = render(HighlightFieldHarness, {
      props: { multiline: true },
    });
    expect(screen.getByRole("textbox").tagName).toBe("TEXTAREA");
    expect(
      container.querySelector(".mica-text-field-mirror")?.textContent,
    ).toBe("Ship !high #ui​");
  });

  it("adds nothing to a plain field", () => {
    const { container } = render(TextFieldHarness);
    expect(container.querySelector(".mica-text-field-mirror")).toBeNull();
  });
});

describe("A press beside a TextField's text", () => {
  it.each([
    { name: "a text field" },
    { name: "a quiet field", quiet: true },
    { name: "a multiline field", multiline: true },
  ])("puts the cursor in $name", async ({ quiet, multiline }) => {
    const { container } = render(TextFieldSlotsHarness, {
      props: { quiet, multiline },
    });
    const user = userEvent.setup();
    const input = screen.getByRole<HTMLInputElement>("textbox");
    for (const part of [".mica-field-lead svg", ".unit", ".mica-field-box"]) {
      input.blur();
      await user.click(container.querySelector(part)!);
      expect(input, part).toHaveFocus();
    }
    // Pressed again, it keeps the focus and what is selected.
    const onblur = vi.fn();
    input.addEventListener("blur", onblur);
    input.setSelectionRange(1, 3);
    await user.click(container.querySelector(".mica-field-box")!);
    expect(onblur).not.toHaveBeenCalled();
    expect([input.selectionStart, input.selectionEnd]).toEqual([1, 3]);
  });

  it("leaves a control in a slot its own press", async () => {
    const onclear = vi.fn();
    render(TextFieldSlotsHarness, { props: { onclear } });
    const clear = screen.getByRole("button", { name: "Clear" });
    await userEvent.setup().click(clear.querySelector("svg")!);
    expect(onclear).toHaveBeenCalledOnce();
    expect(clear).toHaveFocus();
  });

  it("does nothing while disabled", async () => {
    const { container } = render(TextFieldSlotsHarness, {
      props: { disabled: true },
    });
    await userEvent.setup().click(container.querySelector(".mica-field-box")!);
    expect(container.querySelector("[tabindex]")).toHaveFocus();
  });
});
