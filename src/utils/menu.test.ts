import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import Combobox from "../inputs/Combobox.svelte";
import Select from "../inputs/Select.svelte";
import MenuHarness from "../overlays/fixtures/MenuHarness.svelte";

const css = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "menu.css"),
  "utf8",
);
/** The declarations of a rule, by its selector. */
const rule = (selector: string) => {
  const start = css.indexOf(`  ${selector} {`);
  expect(start, selector).toBeGreaterThan(-1);
  return css.slice(start, css.indexOf("}", start));
};

it("has Material's expressive menu shapes: 16 around, 12 chosen, 4 the rest", () => {
  expect(rule(".mica-menu-surface")).toContain(
    "radius: var(--mica-shape-large)",
  );
  expect(rule(".mica-menu-viewport")).toContain(
    "radius: var(--mica-shape-medium)",
  );
  expect(rule(".mica-menu-row")).toContain(
    "radius: var(--mica-shape-extra-small)",
  );
  expect(
    rule('.mica-menu-row:is(.selected, [data-state="checked"])'),
  ).toContain("radius: var(--mica-shape-medium)");
});

const options = [
  { value: "a", label: "Alpha" },
  { value: "b", label: "Beta" },
];
const items = [{ label: "Alpha", onselect: () => {} }];

it.each([
  ["Menu", () => render(MenuHarness, { items }), "button"],
  ["Select", () => render(Select, { options, label: "Pick" }), "combobox"],
  [
    "Combobox",
    () => render(Combobox, { options, label: "Pick" } as never),
    "combobox",
  ],
] as const)("%s draws its list with them", async (_name, draw, role) => {
  draw();
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  await user.click(screen.getByRole(role));
  const row = (await screen.findByText("Alpha")).closest(".mica-menu-row");
  const viewport = row?.closest(".mica-menu-viewport");
  expect(viewport?.closest(".mica-menu-surface")).toBeInTheDocument();
});
