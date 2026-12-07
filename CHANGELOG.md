# Changelog

Every release of mica. Versioning rules: [docs/versioning.md](docs/versioning.md).

## Unreleased

- New look, after [bits-ui.com](https://bits-ui.com): neutral zinc grays, a monochrome accent (near-black in light, near-white in dark), see-through lines, solid floating layers, short flat shadows, a 2px text-colored focus ring 2px off the control, and quicker motion. Geist, the logo and the `--mica-*` names stay. **Breaking (visual):** `--mica-accent` is no longer blue; body text is 14px (was 13) and the type scale moves up (xs to 2xl: 12, 13, 14, 15, 17, 20); controls are 32 / 40 / 48px (were 26 / 32 / 40) and rows 40px (were 30); radius steps are 5, 6, 9, 10, 12, 16 (were 4, 6, 7, 10, 12, 14); `--mica-dialog-md` is 490px (was 520); `--mica-glass` is solid and `--mica-glass-filter` is `none`; `--mica-shadow-sm`, `--mica-shadow` and `--mica-shadow-lg` point at the new shadows; `--mica-scrim` is darker. Selected text is pale yellow.
- New tokens: `--mica-muted`, `--mica-line-hover`, `--mica-radius-3xl`, `--mica-shadow-mini`, `-mini-inset`, `-card`, `-kbd`, `-popover`, `--mica-focus-ring`, `--mica-focus-field`, `--mica-enter-scale`, `--mica-press-scale`, `--mica-selection`, `--mica-on-selection`.
- `kbd` in `base.css` is a key cap with a line and a small shadow. `Switch`'s thumb takes `--mica-on-accent` when on, so it shows on the light track in dark mode.
- mica now depends on [Bits UI](https://bits-ui.com) (and `@internationalized/date`, which it needs). Components built on it keep their names and props.
- `Menu` is built on Bits UI's `DropdownMenu`: same `items`, `label`, `align` and `trigger` snippet, with Bits UI's focus handling, typeahead, collision-aware placement and enter and leave animation. **Breaking:** `MenuTriggerProps` is now `Record<string, unknown>` (the trigger gets Bits UI's props; spreading them works as before). Opening with the mouse focuses the menu without highlighting an item; Enter, Space or ArrowDown on the trigger still starts on the first item, ArrowUp on the last. While open, the menu is modal: the page behind ignores the pointer until it closes. Keys pressed in it still never reach an app's own shortcuts.

- **Breaking:** `Dialog` is built on Bits UI's Dialog instead of a native `<dialog>`. Props are unchanged. It renders at the end of `<body>` with its own scrim, so CSS that targeted `dialog.mica-dialog`, `[open]` or `::backdrop` needs `.mica-dialog` and `[data-state="open"]` instead. It opens and closes with a short animation, so it leaves the page a moment after `open` turns false; `onclose` runs once it has gone. Focus is trapped while open and returns to the opener.
- `Dialog` matches bits-ui.com: 20px radius, 20px padding, an 18px title and a flat footer without its band.
- `Dialog` and `Menu` take the `data-theme` of the section they open from, so a dark panel inside a light page opens dark layers.
- `Select` is built on Bits UI: its `Select` normally, and a `Popover` with a `Command` list when `searchable`. Props are unchanged, and hint keys, ArrowUp opening on the last option, and key containment all still work. The list lines up with the trigger's left edge, flips when there is no room, animates, and takes the theme of the section it opens from. **Breaking:** the trigger of a plain `Select` has role `combobox` (it was a `button` with a listbox popup), and focus stays on it while the list is open, as on other comboboxes. Either kind is modal while open: the page behind it ignores the pointer.
- `Combobox` is built on Bits UI's `Combobox`. Props are unchanged, and so is the loose matching with highlighted letters, keywords and the "Create" row. The list lines up with the field and flips when there is no room. A check marks the chosen option. Focusing the field selects its text, so typing replaces the chosen label. The list now animates and takes the theme of the section it opens from. **Breaking:** while open the list is modal: the page behind it ignores the pointer.
- `CommandPalette` is built on Bits UI's `Command`, inside mica's `Dialog`. Props, ranking, groups, `limit`, `highlighted`, hints, `footer` and the ⌘, ⌥ and ⇧ actions on Enter or click are unchanged. Rows are 40px with a muted highlight, the arrow keys wrap around, and matched letters in a title no longer have gaps around them. **Breaking:** highlighted rows carry `data-selected` instead of the `.active` class.
- `Sheet` is built on Bits UI's Dialog instead of a native `<dialog>`. Props, including `modal={false}` (no scrim, page stays usable), are unchanged. It slides out as well as in, takes the theme of the section it opens from, and has a 20px corner radius. **Breaking:** it renders at the end of `<body>` with its own scrim; CSS that targeted `dialog.mica-sheet`, `[open]` or `::backdrop` needs `.mica-sheet` and `[data-state="open"]` instead. `onclose` runs once it has slid out.
- `DateField` is built on Bits UI's `Popover` and `Calendar` (with `@internationalized/date` inside; the value is still a `"YYYY-MM-DD"` string). Props, shortcuts, Clear, `min`, `max`, `weekStart`, `locale`, `warnPast`, the arrow keys, Home, End, and PageUp and PageDown (with Shift for a year) are unchanged. The calendar always shows six weeks, marks today with a dot, and its days are 36px with a solid chosen day, after bits-ui.com. It takes the theme of the section it opens from. **Breaking:** the calendar is a `<table>`, and days carry Bits UI's `data-selected`, `data-today` and `data-outside-month` instead of the `.chosen`, `.today` and `.other` classes. `TimeField` stays mica's own: Bits UI's TimeField is a segmented input, not a field you type "930p" into.

## 0.4.0 (unreleased)

- Checks run locally: `npm run verify` runs lint, typecheck, tests and the playground build. The GitHub Actions workflow runs only when started by hand, since Actions minutes are used up.
- Touch screens: text typed into `TextField`, `Combobox`, `Select` search, `TimeField` and the `CommandPalette` is at least 16px, so iOS no longer zooms the page when a field gets focus. `base.css` does the same for an app's own inputs, textareas and selects. New token `--mica-font-size-touch` (16px).
- `ListRow` and `TreeRow`: `current` marks the row that is open now (bar on the left, `aria-current`), while `selected` is only the soft fill for the keyboard row or picked rows. `selected` alone still marks the row current as before; that is deprecated, so pass `current` for the open row. `data-*` attributes pass through to the row element. A field inside a row (renaming in place) keeps its whole focus ring instead of being clipped.
- Fixes to `Board`: a `DragHandle` inside a card now drags it, with a mouse, pen or touch; a tap opens a card on touch screens, as the docs said (cards now open on click, and a click right after a drag is ignored); clicks and keys in controls inside a card (a checkbox, a field, a menu button) stay with that control instead of opening, dragging or moving the card. `DragHandle` marks itself with `data-drag-handle` and always shows on touch screens, where `reveal` had hidden it for good.
- `Field`: a visible label, help or error, and required mark for any control, with ids handed to the control. `mode="group"` names several controls at once (a row of toggle buttons, checkboxes) as a `role="group"`; `inline` puts the label on the left for settings rows and properties panels. `Select`, `DateField` and `SegmentedControl` take `showLabel` to show their label above them, styled like a `TextField`'s.
- `Menu`: items take `keys` (`["⌘", "L"]`), drawn as `Kbd` caps and given to screen readers as `aria-keyshortcuts`; the older `shortcut` string is drawn as caps too. Checkable items: `checked` makes an item a `menuitemcheckbox` with a tick, `radio` a `menuitemradio` with a dot, and `keepOpen` leaves the menu open so several can be ticked.
- `CommandPalette`: `bind:highlighted` gives the command the keyboard or pointer is on. A command's `actions` run with a modifier on Enter or click (`mod` is ⌘ on Apple devices and Ctrl elsewhere, then `alt`, `shift`); a modifier with no action does nothing. `hints` draws a row under the list with Enter (`enterLabel`), the highlighted command's modifier actions and Esc; `footer` replaces it with the app's own. `isApple()` exported.
- `Sheet`: a `Panel` that slides in over the page from the right, full height, on a solid raised surface with a shadow and a scrim (Escape, the close button or a click on the scrim closes it; focus moves in and back). On phones (below 640px) it fills the screen and slides up. `modal={false}` keeps the page usable beside it with no scrim, for an item open next to its list. Width from `width` or the new token `--mica-sheet-width` (480px).
- Icons: `Icon` draws one shared stroke set (about 50 icons, incl. plus, clock, projects, checklist, inbox, today, settings); apps add their own glyphs with `addIcons()`, which refuses to replace mica's. `AppMark` is the slot for an app's own mark (its SVG, an icon, an image, or the first letter on an accent tile).
- `ProgressRing` can be pressed: `onpress` (click, tap, Enter, Space) and `onlongpress` (hold for `holdMs`, right-click, Shift+Enter or the context-menu key; a long press never also presses), with `longPressLabel` read to screen readers and anything you pass drawn in the middle. Without actions it is the same progressbar as before.
- `TextField` takes `highlight`: marks, or a function from the value to marks, coloured as the person types (single-line and multiline). `findMarks()` turns an app's own patterns (regular expressions with a colour and a kind) into marks; `splitMarks()` and `tidyMarks()` are there for custom drawing. mica knows no syntax of its own.
- `StatusDot`: a coloured dot and a word for a state that changes on its own, like sync or a connection (ok, busy, warn, error, off); `live` announces changes to screen readers.
- `Stat`: one number with its label, an optional unit, change (with trend and good or bad colour), a line under it and an aside such as a ring.
- `Menu`: the trigger props can be spread onto mica's `Button` as well as a native button (`<Button {...props}>`). `MenuTriggerProps` now lists only what the menu sets (type, aria attributes, click and key handlers, and the attachment that anchors the menu) instead of every button attribute.

## 0.3.0

- Guidelines: [interaction patterns](docs/patterns.md) for creating things (one global New menu, C, "New X" in headers and empty states, quick-add first), navigation, page headers, empty states, confirmations and undo, and shared keyboard shortcuts.
- `Kbd`: keyboard keys drawn as caps (`["⌘", "K"]`), solid or outline, sm/md, read aloud as words ("Command K").
- `Badge`: a label or tag in any of the nine label hues (or any CSS color), as a dot, soft or outline chip, sm/md, with an icon and an optional remove button. `labelHues` and `colorValue()` exported for apps that draw their own colored things.
- `ProgressBar` and `ProgressRing`: how much of something is done, as a bar (sm/md) or a small ring for rows and headers, in the accent or a label hue, with `progressbar` semantics.
- `Checkbox`: native checkbox with mica styles, square for settings and selection or round for to-dos (round strikes through its label when checked), indeterminate, sm/md. `Switch`: native checkbox with the `switch` role, a label and an optional description.
- `ToggleButton`: a button that stays pressed (`aria-pressed`), with text or icon only, sm/md, `bind:pressed`.
- `SegmentedControl`: pick one of a few options (list or board, day/week/month) as a radio group with arrow keys, icons or icon-only segments, sm/md and full width.
- `StatusIcon` (backlog, todo, in progress with a pie for how far, in review, done, canceled) and `PriorityIcon` (none, urgent, high, medium, low as bars), with `statusNames` and `priorityNames`.
- `EmptyState`: what goes in an empty list and how to add the first one, as a block with icon, title, line and action, or one `inline` line inside a group.
- `PageHeader`: the page's `h1` with a breadcrumb, description, icon, actions and a row below, wrapping instead of overlapping, optionally sticky. `Subhead`: a group heading with a count and small actions.
- `Sidebar` with `NavSection` and `NavItem`: the app's places, with header and footer slots, counts, shortcut hints and the current page marked, and an `overlay` mode for narrow screens (slides in over a scrim, Escape closes, focus moves in and back).
- `TabBar`: the phone layout's main places as a floating glass bar (or inline), with icons that know when they're selected, count or dot badges and an optional round action button.
- `ListRow` and `ListGroup`: rows that open on click with leading and trailing slots that stay clickable, a selected state, muted rows and a second line; groups with a heading, count, icon and actions that collapse (`bind:collapsed`) and can stick to the top.
- `Board`: columns of cards you move by dragging with the mouse or with Shift and the arrow keys, Enter to open, moves announced to screen readers, Escape to cancel a drag. `DragHandle`: a grip for reorderable rows, optionally shown only on hover.
- Toasts: `toast(text, { action, tone, duration, id })` from anywhere, shown by one `<Toaster />`. An action ("Undo") keeps it 8 seconds, a `problem` toast stays until dismissed, at most three show, hover or focus pauses the timer.
- `Dialog`: `headerless` for quick-add and the command palette (the title still names the dialog for screen readers, no close button), `placement` center or top (headerless dialogs sit near the top), and `glass`.
- `Combobox`: a text field that filters a list as you type, with matched letters highlighted, keywords, hints, and an optional "Create …" row. `match()` and `rank()` do the loose matching (whole words first, then letters in order, preferring word starts); `Highlight` draws the matched letters.
- `CommandPalette`: a headerless glass dialog listing commands in groups with shortcuts, filtered loosely as you type with the best group first, run with Enter. `bind:query` lets the app add results such as matching items.
- `DateField`: a date as a button that opens a calendar with Today, Tomorrow, Next week and Clear, full keyboard movement (arrows, Page Up/Down, Home/End), min/max and an overdue tint. `TimeField`: types times loosely ("9", "930", "9:30 pm") and steps with the arrow keys. Date helpers for "YYYY-MM-DD" days exported.
- `prose.css`: styles for rendered Markdown inside `class="mica-prose"` (headings, lists, task lists, code, quotes, tables), at zero specificity, with a `small` size. Import it as `mica/prose.css`. Tests now check that every component uses only tokens that exist.
- `YearGrid`: a year of days as small squares (not done, partly, done, skipped), with month labels, today outlined, weeks starting Monday or Sunday, and clickable days you can move between with the arrow keys.
- `TimerBar`: the running timer, with a live dot, what's being timed, a clock that ticks every second and a stop button. `formatClock()` formats elapsed time.
- `ProgressCount`: a small bar with the count beside it, short ("1/3") or long ("1 of 3 done"), that turns green when everything is done.
- `ParentLine`: "↳ PER-3 Visit DMV…" under a sub-task shown away from its parent, cut short when long, as a link, a button or plain text.
- `TreeRow`: a `ListRow` that nests, with indent by depth, a guide line back to its parent, a fold chevron and Left/Right arrow keys to fold, unfold and step up to the parent. `ListRow` gains `onkeydown` and `style`.
- `CardDisclosure`: a progress bar on a board card that opens the card's sub-list inline, where items can be ticked without leaving the board.
- Guidelines: [sub-tasks](docs/patterns.md#sub-tasks): nested or separate, progress on the parent, when to show the parent line, and how search treats sub-tasks.

## 0.2.0

- Fix: while a `Select` or `Menu` is open, its keys (typeahead, search typing, arrows, Enter, Escape, Tab) stop at the layer, so an app's single-key shortcuts on `document` or `window` no longer fire. Chords with Cmd, Ctrl or Alt still pass. Arrow keys that open them from the trigger stop there too.
- `containKeys(handler)`: the same behavior as an attachment for custom layers.
- `Button`: secondary, primary, ghost and danger; sm, md and lg; leading icon, icon-only with `label`, shortcut hint, `loading`, and `href` for links that look like buttons.
- Token: `--mica-on-danger` for text on a danger fill.
- `TextField`: labelled input or `multiline` textarea with `bind:value`, help text, error (sets `aria-invalid` and is read as the description), required mark, icon and end slot, sm/md/lg, and a visually hidden label option. Other input attributes pass through.
- `Dialog`: native modal `<dialog>` with title, description, body, footer, sm/md/lg widths (`--mica-dialog-*` tokens), `alert` for confirmations, `bind:open`, `onclose`, Escape and outside press to close, focus in and back out, page scroll locked while open. While it's open its keys don't reach app shortcuts on `document` or `window`, and key handlers inside it still run.
- Select and Menu opened inside a Dialog render inside it, above its backdrop, instead of behind it.

## 0.1.0

First version.

- Tokens: light and dark from one set of `--mica-*` CSS variables (`light-dark()`), a 12-step neutral gray scale, one blue accent, state colors, glass and shadow for floating layers, radius, 4px spacing, control sizes, motion and layers. Theme follows the system, `data-theme` forces it.
- State shades: `--mica-ok-*` and `--mica-warn-*` get `-solid`, `-text` and `-soft` like danger, plus `--mica-on-warn`.
- Label colors: nine hues (`--mica-label-*`) with `-soft` backgrounds for tags, projects and avatars.
- Elevation: `--mica-shadow-sm` and `--mica-shadow-lg` beside `--mica-shadow`, and `--mica-line-width` / `--mica-line-width-strong`; components use the line width token.
- Motion: `--mica-duration-slow` (240 ms) for dialogs and sheets, and `--mica-ease-out` / `--mica-ease-in` for things arriving and leaving.
- Layers: `--mica-z-sidebar` for an overlaid sidebar and `--mica-z-tooltip` as the top layer.
- Sizes: icon sizes and stroke, sidebar, header, content and page widths as tokens; `breakpoints` and `media()` exported for code, with the same values in the guidelines.
- Disabled: `--mica-disabled-opacity` and `--mica-text-disabled`, used by Select, Menu and native controls in `base.css`.
- Type: font families (sans and mono), an 8-step size scale, weights, line heights, letter spacing, and type roles (`--mica-type-display` to `--mica-type-caption`, plus `--mica-type-code`) used as `font` shorthands.
- Fonts: Geist and Geist Mono (variable, Latin and Latin Extended) ship inside the package in `fonts.css`, so apps load nothing from outside. OFL licenses in `src/fonts/`.
- `base.css`: imports the fonts and sets page colors, body text, headings, links, code, `pre`, `kbd`, `hr` and the focus ring, all with zero specificity.
- `Select`: styled replacement for native selects with hints, search, icons, sizes and full keyboard support.
- `Menu`: action menu with shortcuts, separators, danger and disabled items.
- `Panel`: solid surface whose header wraps instead of overlapping.
- Helpers: `place`, `follow`, `portal`, `onPressOutside`, `step`, `edge`, `typeahead`.
- Logo: the cleaved hexagon mark and the mica wordmark (Geist 600, outlined), one-color and blue accent, plus a theme-aware favicon, in `src/logo/`.
- Guidelines in `docs/guidelines.md`; playground with `npm run dev`.
