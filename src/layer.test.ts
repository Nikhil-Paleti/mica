// Every mica rule sits in @layer mica. CSS outside any layer beats CSS inside
// one whatever the selector, so an app's own styles always win over mica's.
import { readdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { compile } from "svelte/compiler";
import { describe, expect, it } from "vitest";

const read = (file: string) =>
  readFileSync(new URL(file, import.meta.url), "utf8");

/** The top-level statements of a stylesheet, comments removed. */
export function topLevel(css: string): string[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "{") depth++;
    else if (c === "}" && --depth === 0) {
      out.push(text.slice(start, i + 1).trim());
      start = i + 1;
    } else if (c === ";" && depth === 0) {
      out.push(text.slice(start, i + 1).trim());
      start = i + 1;
    }
  }
  if (text.slice(start).trim()) out.push(text.slice(start).trim());
  return out.filter(Boolean);
}

/** True when the statement is allowed outside the layer. */
const outside = (statement: string) =>
  /^@import\s/.test(statement) || /^@font-face\s*\{/.test(statement);

describe("@layer mica", () => {
  it.each([
    "./tokens.css",
    "./base.css",
    "./prose.css",
    "./fonts.css",
    "./utils/visually-hidden.css",
  ])("%s puts every rule in the layer", (file) => {
    for (const statement of topLevel(read(file))) {
      if (outside(statement)) continue;
      expect(
        statement.startsWith("@layer mica {"),
        statement.slice(0, 60),
      ).toBe(true);
    }
  });
});

/** Every .svelte file mica ships, internal parts included, as src paths. */
function components(): string[] {
  return readdirSync(dirname(fileURLToPath(import.meta.url)), {
    recursive: true,
    encoding: "utf8",
  })
    .filter((file) => file.endsWith(".svelte") && !file.includes("fixtures"))
    .sort();
}

/**
 * Components whose styles aren't in the layer yet. Their test is expected to
 * fail, so each fix has to take its file out here.
 */
const todo = new Set<string>([
  "charts/BarList.svelte",
  "charts/CapacityMeter.svelte",
  "charts/EstimateBar.svelte",
  "charts/MeterTrack.svelte",
  "charts/ProgressBar.svelte",
  "charts/ProgressCount.svelte",
  "charts/ProgressRing.svelte",
  "charts/SlotMeter.svelte",
  "charts/Sparkbars.svelte",
  "charts/WeekdayBars.svelte",
  "datetime/DateField.svelte",
  "datetime/DayStrip.svelte",
  "datetime/DurationPicker.svelte",
  "datetime/HistoryStrip.svelte",
  "datetime/MonthGrid.svelte",
  "datetime/RelativeTime.svelte",
  "datetime/TimeField.svelte",
  "datetime/YearGrid.svelte",
  "display/Badge.svelte",
  "display/Highlight.svelte",
  "display/Kbd.svelte",
  "display/MediaThumbnail.svelte",
  "display/Stat.svelte",
  "display/StatusDot.svelte",
  "feedback/EmptyState.svelte",
  "feedback/NewItemsPill.svelte",
  "feedback/Skeleton.svelte",
  "feedback/SkeletonRows.svelte",
  "feedback/Toaster.svelte",
  "icons/AppMark.svelte",
  "icons/Icon.svelte",
  "icons/IconChip.svelte",
  "inputs/Button.svelte",
  "inputs/Checkbox.svelte",
  "inputs/Combobox.svelte",
  "inputs/Field.svelte",
  "inputs/RadioGroup.svelte",
  "inputs/SegmentedControl.svelte",
  "inputs/Select.svelte",
  "inputs/Slider.svelte",
  "inputs/Switch.svelte",
  "inputs/TagField.svelte",
  "inputs/TextField.svelte",
  "inputs/ToggleButton.svelte",
  "inputs/ToggleGroup.svelte",
  "layout/Accordion.svelte",
  "layout/Card.svelte",
  "layout/CardDisclosure.svelte",
  "layout/PageHeader.svelte",
  "layout/Panel.svelte",
  "layout/SidePanel.svelte",
  "layout/SplitView.svelte",
  "layout/Subhead.svelte",
  "lists/Board.svelte",
  "lists/ColumnRow.svelte",
  "lists/DragHandle.svelte",
  "lists/ListColumns.svelte",
  "lists/ListGroup.svelte",
  "lists/ListRow.svelte",
  "lists/RowCore.svelte",
  "lists/RowFold.svelte",
  "lists/RowOpen.svelte",
  "navigation/NavItem.svelte",
  "navigation/NavSection.svelte",
  "navigation/Sidebar.svelte",
  "navigation/Switcher.svelte",
  "navigation/TabBar.svelte",
  "navigation/Tabs.svelte",
  "overlays/CommandPalette.svelte",
  "overlays/Dialog.svelte",
  "overlays/Menu.svelte",
  "overlays/ModalCore.svelte",
  "overlays/Popover.svelte",
  "overlays/Sheet.svelte",
  "overlays/Tooltip.svelte",
  "patterns/ParentLine.svelte",
  "patterns/PriorityIcon.svelte",
  "patterns/StatusIcon.svelte",
  "patterns/TimerBar.svelte",
  "patterns/TimerToggle.svelte",
]);

describe("@layer mica in components", () => {
  const files = components();

  it("lists only real files as to do", () => {
    for (const file of todo) expect(files, file).toContain(file);
  });

  for (const file of files)
    (todo.has(file) ? it.fails : it)(file, () => {
      // Checked on the compiled CSS, so it holds for what apps get.
      const { css } = compile(read(`./${file}`), {
        filename: file,
        css: "external",
      });
      for (const statement of topLevel(css?.code ?? "")) {
        expect(
          statement.startsWith("@layer mica"),
          statement.slice(0, 60),
        ).toBe(true);
      }
    });
});
