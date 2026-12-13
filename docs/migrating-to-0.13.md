# Migrating to 0.13

0.13 is a cleanup release and breaks nothing: every name an app used in 0.12 still works. Where a prop, type, class, CSS variable, token or export got a better name, the old one stays as a deprecated alias. Deprecated names log nothing at runtime; they are marked `@deprecated` in their JSDoc (so your editor strikes them through) or in a comment in the CSS, and they go away in 0.14. When both the old and the new name are given, the new one wins.

To upgrade, bump the tag to `v0.13.0`, then work through the renames below at your own pace. Check the visual changes once, especially lists with `size="sm"` rows.

Each section lists, for one group:

- **Renamed**: old → new. The old name still works until 0.14.
- **Deprecated**: going in 0.14 with no direct rename.
- **Visual**: what looks different without any change in your code.
- **Behaviour**: what works differently without any change in your code.

## All components

- **Renamed**: every exported component now has a public root class `mica-<name>` (`mica-list-row`, `mica-board`, `mica-badge`, `mica-button`, `mica-empty-state` and so on). The old bare classes (`.board`, `.list-row`, `.column-row`, `.empty`, `.year`, `.bar`, `.timer`, `.badge`, `.kbd`, `.panel`, `.page-header`, `.tabs`, `.tab-bar`, `.toaster`, `.checkbox`, `.switch`, `.slider`, `.radio-group`, `.segmented`, `.text-field`, `.combobox`, `.toggle`, `.toggle-group`, `.accordion`, `.disclosure`, `.subhead`, `.list-group`, `.nav-item`, `.section`, `.sidebar`, `.button`, `.menu`, `.popover`, `.tooltip`, `.parent-line`, `.priority`, `.status`, `.timer-toggle`, `.drag-handle`, `.progress-count`, `.time`, `.trigger`) stay on the same elements until 0.14. Style the `mica-` class instead.
- **Behaviour**: the classes components used to hide text from sight (`.sr`, `.hidden`, `.full`, `.said`, `.hint`) are replaced by one shared `.mica-visually-hidden` (in `base.css`, and imported by each component that uses it). They were internal; if you styled them, use `.mica-visually-hidden` in your own markup.

## Foundations (tokens)

- **Renamed**: `--mica-shadow-sm` → `--mica-shadow-mini`; `--mica-shadow` and `--mica-shadow-lg` → `--mica-shadow-popover`. Same values, so nothing looks different.
- **New**: `--mica-row-sm` (32px), and size tokens for sizes that were pixel numbers in components: `--mica-icon-xl`, `--mica-chip-sm`/`-md`, `--mica-dot-sm`/`-md`, `--mica-check-sm`/`-md`, `--mica-tile-sm`/`-md`/`-lg`/`-xl`, `--mica-popover-sm`/`-md`, `--mica-menu-min-width`, `--mica-menu-max-height`, `--mica-combobox-min-width`/`-max-width`/`-max-height`, `--mica-board-column-width`, `--mica-tree-indent`, `--mica-tab-bar-height`, `--mica-tab-bar-action`. Every component renders at the same size as before, except the two noted under Inputs and Icons.

## Inputs

- **Renamed**:
  - Select: type `SelectOption` → `Option`.
  - SegmentedControl: type `Segment` → `Option`.
  - RadioGroup: type `RadioOption` → `Option`.
  - ToggleGroup: type `ToggleItem` → `Option`.
  - Combobox: `emptyText` → `labels.empty`, `createLabel` → `labels.create`.
- **Labels**: Select, DateField, SegmentedControl, Combobox and TimeField take `hideLabel`, which wins over `showLabel`. `showLabel` still works and the default is unchanged (label hidden). The plan for a later release is that labels show by default on every field, with `hideLabel` as the one way to hide them, so prefer `hideLabel` in new code.
- **Visual**:
  - Select, Combobox and Checkbox draw their chevrons and checks with `Icon` at `--mica-icon-stroke` (1.5px), a little thinner than before (1.6px to 2.25px).
  - RadioGroup's group label uses the shared Field label style (secondary text, small label size, 6px gap above the options instead of 8px). `required` now shows the red asterisk; new `description` and `error` props.
  - Combobox: the gap inside an option is 8px, was 9px.
  - TextField: a one-line field with highlight marks keeps the spaces between marks. They were dropped, so the caret drifted from the colored text.

## Date and time

- **Renamed**:
  - YearGrid, HistoryStrip, MonthGrid: day states `"empty"`, `"some"`, `"done"`, `"skipped"`, `"off"` → a `DayLevel`: a number from 0 to 1, `"rest"` or `null` (empty is 0, some is 0.5, done is 1, skipped is `"rest"`, off is `null`). The old words are still accepted and keep their old spoken text.
  - YearGrid, HistoryStrip, MonthGrid: `describe(date, state)` → `describeDay(day)`, which gets `{ date, level, today }`.
  - YearGrid: type `YearDay` → `DayLevel`. MonthGrid: type `MonthDay` → `DayLevel`.
  - DurationPicker: `typedLabel` → `labels.typed`.
  - TimeField: `hour12` → `hourCycle` (`12` or `24`). With neither, the clock follows `locale`, and is 12-hour with no locale, as before.
  - HistoryStrip: root class `mica-history` → `mica-history-strip` (both are on the element until 0.14).
- **Visual**: DateField's chevron is drawn with `Icon` at 1.5px, a little thinner than before.
- **Behaviour**: TimeField shows a malformed `value` ("9am", "25:00") as empty instead of breaking.

## Overlays

- **Renamed**:
  - CommandPalette: `emptyText` → `labels.empty`; root class `mica-palette` → `mica-command-palette` (both are on the element until 0.14).
  - Dialog, Sheet: `closeLabel` → `labels.close`.
  - Menu: `MenuAction.shortcut` (one string) → `keys` (an array, such as `["⌘", "L"]`).
- **Visual**: Menu's checks are drawn with `Icon` at 1.5px, a little thinner than before.
- **Behaviour**:
  - CommandPalette reads the platform after mount, so it renders the same on the server and in the browser. The first render shows Ctrl and Alt; on Apple devices they turn into ⌘ and ⌥ once mounted.
  - An open Menu lets chords with Cmd, Ctrl or Alt through to the app (Cmd+K and other app commands keep working). Plain keys still stay in the menu.
  - Menu, Select, Combobox and DateField take `bind:open`, and all overlay-like controls take `onopenchange`. New, nothing to change.

## Layout

- **Renamed**:
  - Accordion: item `title` → `label`.
  - SplitView: root class `mica-split` → `mica-split-view` (both are on the element until 0.14).
- **Visual**: PageHeader's breadcrumb separator chevron is 14px, was 12px.

## Navigation

- **Behaviour**:
  - Sidebar wraps its content in one nav landmark, named by the new `navLabel` (default: `label`). As an open overlay it keeps Tab and Shift+Tab inside and puts focus back on close.
  - NavSection inside a Sidebar is a named group (`role="group"`) in the Sidebar's nav, not a nav of its own. On its own it is still a nav.

## Lists

- **Renamed**:
  - ListColumns, ColumnRow: CSS variable `--column-gap` → `--mica-column-gap`.
  - ListColumns, ListGroup: CSS variable `--list-sticky-top` → `--mica-list-sticky-top`.
  - DragHandle: hover scope class `.mica-drag-scope` → `.mica-reveal-scope` (the class TimerToggle already used, so one class reveals both).
  - Board: `dropText(column)` → `labels.drop(columnTitle)`.
- **Visual**:
  - Row heights come from tokens. ListRow and SkeletonRows `md` grow from 38px to 40px (`--mica-row`); `sm` shrinks from 40px to 32px (`--mica-row-sm`). ColumnRow `md` grows from 38px to 40px. The ListGroup head is 32px, was 34px. Check your `sm` lists after upgrading.
  - TreeRow's fold button shows mica's focus ring when focused, as ColumnRow's did.
  - Board and DragHandle have a "picked up" look for keyboard dragging (card: accent border and shadow; handle: accent-soft background).
- **Behaviour**:
  - ListRow and TreeRow: `selected` no longer sets `aria-current`; only `current` does. A row with only `selected` still draws the bar, so it looks the same.
  - DragHandle supports keyboard dragging (Space picks up, arrows move, Space or Enter drops, Escape puts back). Inside a Board card it is wired for you.

## Display

- **Behaviour**: Kbd has `role="img"`, so its spoken name ("Command K") is read.

## Feedback

- **Renamed**:
  - Toaster: `dismissLabel` → `labels.dismiss`.
  - NewItemsPill: root class `mica-new-items` → `mica-new-items-pill` (both are on the element until 0.14).
- **Behaviour**: Toasts open and close at once while the system asks for reduced motion.

## Charts

- **Renamed**:
  - ProgressCount: `done` → `value`, `total` → `max`.
  - EstimateBar: `estimate` → `limit`.
  - BarList: item `budget` → `limit`.
  - CapacityMeter: `unsetText` → `labels.unset`.
- **Visual**:
  - SlotMeter: slots past the cap and the count use the danger color, were warn.
  - BarList and ProgressBar draw on the shared meter track. BarList bars get rounded ends, a light inset shadow and a 35% light shade (was 40%); ProgressBar's fill ends are no longer squeezed.
- **Behaviour**:
  - Sparkbars and WeekdayBars give screen readers a hidden table of their values. Sparkbars is `role="table"` with the same name (was `role="img"`); WeekdayBars is a `<table>` (was a `role="group"` of `role="img"` days).
  - ProgressRing as a button carries its value in its name ("Read, 2 of 4").

## Icons

- **Deprecated**: `book`, `dumbbell`, `drop`, `pen`, `music`, `cpu`, `server`, `paddle`, `cog`, `package`, `printer` and `compass` moved to `mica/icons/extra`. They are still built in to `mica/icons` until 0.14. To keep them after that, add them once where your app starts: `addIcons(extraIcons)` with `extraIcons` from `mica/icons/extra`. This works in 0.13 already.
- **Visual**:
  - IconChip `lg`: the icon is 24px (`--mica-icon-xl`), was 26px.
  - AppMark: the `--size` style is the token for named sizes (`var(--mica-tile-sm)`), was a px value such as `"28px"`. Same size on screen.

## Patterns

- **Renamed**:
  - StatusIcon: type `Status` → `ItemStatus`.
  - PriorityIcon: type `Priority` → `ItemPriority`.
  - TimerBar: `stopLabel` → `labels.stop`.
  - TimerBar: `formatClock(ms)` → `formatLength(seconds)`, exported from `mica/display` (`formatClock(ms)` is `formatLength(Math.floor(ms / 1000))`).

## Utils

- **Deprecated**: `step`, `edge` and `typeahead`. No mica component uses them; copy them into your app if you need them after 0.14.
