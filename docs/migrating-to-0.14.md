# Migrating to 0.14

0.14 removes every name that 0.13 deprecated. Each one had a replacement in 0.13 that works the same, so the way to upgrade is:

1. Upgrade to 0.13 first and move to the new names, following [migrating to 0.13](migrating-to-0.13.md). Your editor strikes the old names through, since they are marked `@deprecated`.
2. When nothing deprecated is left, bump the tag to `v0.14.0`. TypeScript and svelte-check flag any removed prop, type or export you missed; removed CSS classes, variables and tokens are listed at the end, since nothing flags those.

Nothing else changes in 0.14: no new looks or behaviour beyond what 0.13 already had.

## Inputs

| Removed                              | Use instead                             |
| ------------------------------------ | --------------------------------------- |
| type `SelectOption<T>`               | `Option<T>` from `mica` or `mica/utils` |
| type `Segment<T>` (SegmentedControl) | `Option<T>`                             |
| type `RadioOption` (RadioGroup)      | `Option`                                |
| type `ToggleItem` (ToggleGroup)      | `Option`                                |
| Combobox `emptyText`                 | `labels={{ empty: "…" }}`               |
| Combobox `createLabel`               | `labels={{ create: (text) => "…" }}`    |

## Date and time

| Removed                                                                                         | Use instead                                                                               |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| YearGrid, HistoryStrip, MonthGrid day words `"empty"`, `"some"`, `"done"`, `"skipped"`, `"off"` | A `DayLevel`: `0`, a number between 0 and 1 (`0.5` drew as "some"), `1`, `"rest"`, `null` |
| YearGrid, HistoryStrip, MonthGrid `describe(date, state)`                                       | `describeDay({ date, level, today })`                                                     |
| type `YearDay`, type `MonthDay`                                                                 | `DayLevel`                                                                                |
| DurationPicker `typedLabel`                                                                     | `labels={{ typed: "…" }}`                                                                 |
| TimeField `hour12`                                                                              | `hourCycle={12}` or `hourCycle={24}`                                                      |

Day names change with the words: a day given as a level is named in neutral words ("Tue, Dec 1: full", "50%", "nothing", "rest", "not counted"). If your screen-reader text relied on the old words ("done", "partly done", "not done", "skipped", "nothing due"), pass `describeDay` with your own.

## Overlays

| Removed                    | Use instead               |
| -------------------------- | ------------------------- |
| CommandPalette `emptyText` | `labels={{ empty: "…" }}` |
| Dialog `closeLabel`        | `labels={{ close: "…" }}` |
| Sheet `closeLabel`         | `labels={{ close: "…" }}` |
| Menu item `shortcut: "⌘L"` | `keys: ["⌘", "L"]`        |

Menu `keys` given as one string is one key cap; it is no longer split into modifiers the way `shortcut` was.

## Layout

| Removed                | Use instead |
| ---------------------- | ----------- |
| Accordion item `title` | `label`     |

## Lists

| Removed                  | Use instead                               |
| ------------------------ | ----------------------------------------- |
| Board `dropText(column)` | `labels={{ drop: (columnTitle) => "…" }}` |

## Feedback

| Removed                | Use instead                 |
| ---------------------- | --------------------------- |
| Toaster `dismissLabel` | `labels={{ dismiss: "…" }}` |

## Charts

| Removed                   | Use instead               |
| ------------------------- | ------------------------- |
| ProgressCount `done`      | `value`                   |
| ProgressCount `total`     | `max`                     |
| EstimateBar `estimate`    | `limit`                   |
| BarList item `budget`     | `limit`                   |
| CapacityMeter `unsetText` | `labels={{ unset: "…" }}` |

## Icons

`book`, `dumbbell`, `drop`, `pen`, `music`, `cpu`, `server`, `paddle`, `cog`, `package`, `printer` and `compass` are no longer built in to `mica/icons`. Add them once where your app starts:

```ts
import { addIcons } from "mica/icons";
import { extraIcons } from "mica/icons/extra";

addIcons(extraIcons);
```

Without it, `<Icon name="dumbbell" />` draws nothing.

## Patterns

| Removed                        | Use instead                                               |
| ------------------------------ | --------------------------------------------------------- |
| type `Status` (StatusIcon)     | `ItemStatus`                                              |
| type `Priority` (PriorityIcon) | `ItemPriority`                                            |
| TimerBar `stopLabel`           | `labels={{ stop: "…" }}`                                  |
| `formatClock(ms)`              | `formatLength(Math.floor(ms / 1000))` from `mica/display` |

## Utils

`step`, `edge` and `typeahead` are removed from `mica/utils`. No mica component used them; copy them from the 0.13 source if your app needs them.

## CSS classes, variables and tokens

Nothing flags these for you, so search your own CSS for them. Each component's root now has only its `mica-<name>` class: the short class next to it (`list-row`, `board`, `badge`, `button` and the rest) is gone, so a selector like `.list-row` in your app no longer matches.

| Removed                                                                      | Use instead                                                       |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| The short root class on every component (`.list-row`, `.board`, `.badge`, …) | `.mica-<name>`: `.mica-list-row`, `.mica-board`, `.mica-badge`, … |
| `.mica-palette` (CommandPalette)                                             | `.mica-command-palette`                                           |
| `.mica-new-items` (NewItemsPill)                                             | `.mica-new-items-pill`                                            |
| `.mica-history` (HistoryStrip)                                               | `.mica-history-strip`                                             |
| `.mica-split` (SplitView)                                                    | `.mica-split-view`                                                |
| `.mica-drag-scope` (DragHandle `reveal`)                                     | `.mica-reveal-scope`                                              |
| CSS variable `--column-gap` (ListColumns, ColumnRow)                         | `--mica-column-gap`                                               |
| CSS variable `--list-sticky-top` (ListColumns, ListGroup)                    | `--mica-list-sticky-top`                                          |
| Token `--mica-shadow-sm`                                                     | `--mica-shadow-mini`                                              |
| Tokens `--mica-shadow`, `--mica-shadow-lg`                                   | `--mica-shadow-popover`                                           |
