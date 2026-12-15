# Migrating to 0.16

0.16 makes every component easy to change from your app without copying it: your CSS wins over mica's, every component takes your attributes, a `class` array or object and `bind:ref`, and every inner part has a public class name. Nothing changes in how components look or behave.

Most apps upgrade by bumping the tag to `v0.16.0`. Three things can need edits; check each.

## 1. Global element rules in your CSS now beat mica

All of mica's CSS (tokens, base, prose and every component) now sits in `@layer mica`. CSS outside a layer beats CSS inside one, whatever its selector. That is what lets `.my-button { background: teal }` win over mica's button style. It also means a global element rule in your app now wins over mica's components where before it lost. The usual case is a reset such as:

```css
button {
  border: 0;
  background: none;
  padding: 0;
}
```

Before 0.16, mica's `.mica-button` rules beat it. From 0.16 on it strips mica's buttons too. Search your global CSS for rules on bare elements (`button`, `input`, `a`, `ul`, `h1`…) and do one of:

- Put them in a layer declared before mica's, so mica wins over them and your classes still win over both:

  ```css
  @layer reset, mica;
  @layer reset {
    button {
      border: 0;
      background: none;
      padding: 0;
    }
  }
  ```

- Or scope them to your own markup, such as `.toolbar button`.

If your app already puts its CSS in layers, declare mica's first: `@layer mica, app;`.

Root classes that name a variant, size or state (`.primary`, `.sm`, `.open`) are unchanged. A global rule of yours on such a bare class (`.open { … }`) can reach mica components too; scope it to your own markup.

## 2. Inner parts have new class names

Every class on an inner part of a component is now `mica-<component>-<part>`: Button's `.icon` is `.mica-button-icon`, Dialog's `.title` is `.mica-dialog-title`. These names are now public: they stay stable and you can style them. The old short names are gone.

If your CSS reaches into a component with `:global(.icon)` or the like, rename it. Root classes (`.mica-button`) and the modifier classes above did not change. Two more:

- Highlight now has a root `<span class="mica-highlight">` (`display: contents`, so layout doesn't change). Each marked run is `.mica-highlight-mark`; before, the marks themselves carried `.mica-highlight`.
- A shared floating wrapper is prefixed too: `.layer` is `.mica-popover-layer`, `.mica-tooltip-layer`, `.mica-menu-layer`, `.mica-select-layer`, `.mica-combobox-layer`, `.mica-date-field-layer`.

The renamed parts, by component:

### Inputs

- Button: `icon`, `shortcut`, `spinner`, `text`
- Checkbox: `box`, `text`
- Combobox: `check`, `chevron`, `empty`, `field`, `hint`, `label`, `layer`, `lead`, `list`, `option`, `viewport`
- Field: `control`, `label`, `note`, `required`
- RadioGroup: `description`, `dot`, `option`, `options`, `text`
- SegmentedControl: `hint`, `icon`, `segment`, `text`
- Select: `check`, `chevron`, `command`, `empty`, `field`, `hint`, `label`, `layer`, `list`, `option`, `search`, `value`, `viewport`
- Slider: `range`, `thumb`, `track`
- Switch: `description`, `label`, `text`, `thumb`, `track`
- TagField: `box`, `tags`
- TextField: `box`, `end`, `icon`, `ink`, `mark`, `mirror`, `runs`
- ToggleButton: `icon`, `text`
- ToggleGroup: `item`

### Date and time

- DateField: `cell`, `clear`, `day`, `dow`, `grid`, `layer`, `layer-wrap`, `month`, `nav`, `row`, `shortcuts`, `title`, `trigger`, `value`
- DayStrip: `day`, `days`, `disc`, `head`, `number`, `title`, `weekday`
- DurationPicker: `row`, `typed`
- HistoryStrip: `cell`, `month`, `week`
- MonthGrid: `cell`, `cells`, `head`, `title`, `weekday`
- TimeField: `segment`, `segments`
- YearGrid: `cell`, `column`, `columns`, `months`

### Overlays

- CommandPalette: `caption`, `detail`, `empty`, `footer`, `group`, `hint`, `icon`, `label`, `list`, `option`, `palette`, `row-hint`, `search`, `title`, `viewport`
- Dialog: `body`, `content`, `description`, `foot`, `head`, `heading`, `lg`, `sm`, `title`
- Menu: `check`, `heading`, `hint`, `item`, `label`, `layer`, `separator`, `shortcut`
- ModalCore: `scrim`
- Popover: `layer`, `md`, `sm`
- Sheet: `panel`
- Tooltip: `layer`

### Layout

- Accordion: `chevron`, `content`, `header`, `inner`, `item`, `title`, `trigger`
- Card: `open`
- CardDisclosure: `bar`, `chevron`, `items`
- PageHeader: `actions`, `bar`, `below`, `current`, `description`, `heading`, `icon`, `sep`, `title`
- Panel: `actions`, `body`, `close`, `foot`, `head`, `heading`, `title`
- SidePanel: `panel`
- SplitView: `content`, `handle`, `side`
- Subhead: `actions`, `count`, `title`

### Navigation

- NavItem: `count`, `icon`, `item`, `label`
- NavSection: `caption`
- Sidebar: `body`, `footer`, `header`, `nav`, `scrim`
- Switcher: `chevron`, `name`, `placeholder`
- TabBar: `action`, `badge`, `icon`, `label`, `tab`, `tabs`
- Tabs: `count`, `list`, `panel`, `tab`

### Lists

- Board: `action`, `card`, `cards`, `column`, `count`, `empty`, `head`, `slot`, `title`
- ColumnRow: `cell`, `description`, `lines`
- ListColumns: `head`, `label`
- ListGroup: `actions`, `chevron`, `count`, `head`, `icon`, `rows`, `title`, `toggle`
- ListRow: `description`, `end`, `leading`, `main`
- RowOpen: `text`

### Display

- Badge: `dot`, `icon`, `remove`, `text`
- Kbd: `cap`, `then`
- MediaThumbnail: `duration`, `empty`
- Stat: `aside`, `change`, `detail`, `label`, `line`, `unit`, `value`
- StatusDot: `dot`, `text`

### Feedback

- EmptyState: `action`, `description`, `icon`, `title`
- NewItemsPill: `pill`
- SkeletonRows: `end`, `main`, `media`, `row`, `second`
- Toaster: `action`, `close`, `dot`, `mark`, `text`, `toast`

### Charts

- BarList: `bar`, `detail`, `head`, `item`, `label`, `note`, `value`
- CapacityMeter: `amount`, `bar`, `excess`, `head`, `label`, `numbers`, `planned`
- EstimateBar: `amount`, `track`
- MeterTrack: `limit`, `plan`, `plan-over`, `used`, `used-over`
- ProgressCount: `text`
- ProgressRing: `burst`, `center`, `check`, `done`, `ring`, `ripple`, `solid`, `spark`, `track`
- SlotMeter: `count`, `slots`
- Sparkbars: `limit`
- WeekdayBars: `day`, `fill`, `name`, `track`, `value`

### Icons

- AppMark: `avatar`, `glyph`, `letter`

### Patterns

- ParentLine: `tag`, `title`
- PriorityIcon: `bang`, `bar`, `box`, `dot`
- StatusIcon: `fill`, `mark`, `ring`, `solid`
- TimerBar: `clock`, `live`, `stop`, `tag`, `title`, `what`

## 3. Props that were attributes are attributes again

Card, ListRow, TreeRow and ColumnRow took `id`, `style` and `data-*` as props of their own. They are now plain attributes like on every other component, so the same code keeps working; only the types changed. Field in `group` mode now puts its `id` on the group (its root), since the group is the control; in its other modes `id` still names the control.

## New: change a component from your app

- **Attributes:** any attribute (`id`, `data-*`, `aria-*`, `title`, handlers) goes on the component's root, or on a field's native input. Handlers and `aria-describedby` add to the component's own.
- **`class`:** a string, an array or an object, as on any Svelte element: `class={["toolbar-button", { active }]}`.
- **`bind:ref`:** the element your attributes land on, on every component.
- **Part classes:** style an inner part by its name, such as `.my-dialog :global(.mica-dialog-title)`.
