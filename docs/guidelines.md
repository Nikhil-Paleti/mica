# mica guidelines

The rules every app follows. Short on purpose: if a rule isn't here, choose the simpler option.

## Principles

- Minimal. Remove before you add. One accent, few weights, few sizes.
- Content first. Chrome stays quiet so the work stands out.
- Fast. Every action answers within a frame. No spinners for local work.
- Keyboard first, touch friendly. Every action has a key; every target works with a thumb.
- Same everywhere. An app built on mica should feel like the others.

## Tokens

- Use `--mica-*` variables, never raw hex, px radii or font stacks in app code.
- Spacing is in 4px steps (`--mica-space-1` to `--mica-space-16`). No odd values.
- Text sizes: 11 (labels, kbd), 12 (meta), 13 (body), 15 (titles), 20 and 32 (page headings).
- Weights: 400 for text, 500 for labels and buttons, 600 for headings. Nothing else.
- Numbers in tables and counts use `font-variant-numeric: tabular-nums`.
- IDs and code use `--mica-font-mono`.

## Light and dark

- Both themes ship together. Never design one and leave the other.
- The theme follows the system by default; `data-theme` on any element forces it.
- Colors come from `light-dark()` in `tokens.css`. Add a new color there, with both values, or don't add it.
- Check contrast in both themes: 4.5:1 for text, 3:1 for icons and focus rings.

## Color

- Grays do almost everything. Steps 1-2 backgrounds, 3-5 fills, 6-8 lines, 9-12 text.
- Blue (`--mica-accent`) marks the primary action, selection and focus. One primary button per view.
- Red, green and amber mean state only (danger, done, warning), never decoration.
- Prefer a thin line (`--mica-line`) to a shadow to separate things.

## Layers

From bottom to top: page, panels, sticky bars, dialogs, floating layers, toasts (`--mica-z-*`).

- Page and panels are solid. Content never sits on glass, so nothing bleeds through.
- Glass (`--mica-glass` + `--mica-glass-filter`) is only for floating layers: menus, selects, popovers, the command palette, toasts.
- Shadows (`--mica-shadow`) are only for floating layers and dialogs.
- Dialogs sit on `--mica-scrim` with a solid `--mica-raised` surface.
- Floating layers render at the top level (fixed position) so a parent's overflow can't clip them.

## Components

- Build a component in mica only when an app needs it, then use it everywhere.
- Native controls that can't be styled the same on every platform (select, menus) are replaced; native inputs, checkboxes and buttons stay native with mica styles.
- Sizes: controls 26 / 32 / 40 px (small, default, touch). Menu and list rows 30 px.
- Radius: 6-7 for controls, 10 for menus and selects, 12 for panels, 14 for dialogs and the palette.
- Show the shortcut next to the action, right aligned, in `--mica-text-2`.
- Headers wrap before they overlap. A long title truncates; actions never cover each other.

## Motion

- Short and quiet: 100 ms for hover and press, 160 ms for opening layers, `--mica-ease`.
- Animate opacity and transform only.
- Respect reduced motion; the tokens set durations to 0 for it.

## Accessibility

- Every interactive element is reachable by keyboard and shows `:focus-visible`.
- Menus and selects follow the WAI-ARIA patterns: arrows move, Enter picks, Escape closes and returns focus.
- Icon-only buttons get an `aria-label`.
- Never use color alone to carry meaning; pair it with a label or shape.
- Touch targets are at least 40 px on touch screens.

## Writing

- Sentence case everywhere: "Move to project", not "Move To Project".
- Buttons say what they do, verb first: "Create issue", "Delete".
- Short. One line for empty states and toasts. No exclamation marks.
- Say what happened and what to do: "Couldn't sync. Retrying."
- Destructive dialogs name the thing and the consequence: "Delete WRK-12?" then what goes away.
