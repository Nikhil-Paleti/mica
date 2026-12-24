import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import DateField from "../datetime/DateField.svelte";
import TimeField from "../datetime/TimeField.svelte";
import Combobox from "./Combobox.svelte";
import Select from "./Select.svelte";

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../utils/field-box.css"),
  "utf8",
).replace(/\/\*.*?\*\//gs, "");

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];

// Each picker that can read as plain text, and the element with its name.
const fields = [
  [
    "Select",
    (p: object) =>
      render(Select<string>, { options, label: "Pick", value: "a", ...p }),
    () => screen.getByRole("combobox", { name: "Pick: Alpha" }),
    "listbox",
  ],
  [
    "Select with search",
    (p: object) =>
      render(Select<string>, {
        options,
        label: "Pick",
        value: "a",
        searchable: true,
        ...p,
      }),
    () => screen.getByRole("button", { name: "Pick: Alpha" }),
    "listbox",
  ],
  [
    "Combobox",
    (p: object) =>
      render(Combobox<string>, { options, label: "Pick", value: "a", ...p }),
    () => screen.getByRole("combobox", { name: "Pick" }),
    "listbox",
  ],
  [
    "DateField",
    (p: object) =>
      render(DateField, { label: "Pick", value: "2020-12-08", ...p }),
    () => screen.getByRole("button", { name: /^Pick: .*Dec 8/ }),
    "dialog",
  ],
  [
    "TimeField",
    (p: object) => render(TimeField, { label: "Pick", value: "09:30", ...p }),
    () => screen.getByRole("group", { name: "Pick" }),
    undefined,
  ],
] as const;

describe.each(fields)("%s with quiet", (_, draw, control, popup) => {
  const box = () => control().closest(".mica-field-box")!;

  it("has no icon or arrow, and the same name and role", () => {
    draw({ quiet: true });
    expect(box()).toHaveClass("quiet");
    expect(box().querySelector("svg")).toBeNull();
  });

  it("keeps them without it", () => {
    draw({});
    expect(box()).not.toHaveClass("quiet");
    expect(box().querySelector("svg")).toBeTruthy();
  });

  it("works from the keyboard as before", async () => {
    draw({ quiet: true });
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    await user.tab();
    expect(box().contains(document.activeElement)).toBe(true);
    if (!popup) return;
    if (control().tagName === "BUTTON") await user.keyboard("{Enter}");
    expect(await screen.findByRole(popup, { name: "Pick" })).toBeTruthy();
  });
});

// jsdom lays nothing out, so this reads the rule that sets the width.
describe("the width of a quiet field", () => {
  const wider =
    /([^{}]+)\{\s*max-width: calc\(100% \+ 2 \* var\(--mica-space-2\)\);/;

  it("makes up for both side margins, so text that fits isn't cut", () => {
    expect(css).toContain("margin: 0 calc(-1 * var(--mica-space-2));");
    expect(css).toMatch(wider);
  });

  it.each([fields[0], fields[2]])(
    "does so in a %s, but not in a row's text",
    (_, draw, control) => {
      const selector = css.match(wider)![1]!.trim();
      draw({ quiet: true });
      const box = control().closest(".mica-field-box")!;
      expect(box.matches(selector)).toBe(true);
      box.parentElement!.classList.add("mica-row-open-text");
      expect(box.matches(selector)).toBe(false);
      box.parentElement!.classList.remove("mica-row-open-text");
      box.classList.remove("quiet");
      expect(box.matches(selector)).toBe(false);
    },
  );
});
