# mica guidelines

The rules every app follows. Short on purpose: if a rule isn't here, choose the simpler option. Where actions go and how they behave is in [interaction patterns](patterns.md).

## Principles

- Minimal. Remove before you add. One accent, few weights, few sizes.
- Content first. Chrome stays quiet so the work stands out.
- Fast. Every action answers within a frame. No spinners for local work.
- Keyboard first, touch friendly. Every action has a key; every target works with a thumb.
- Same everywhere. An app built on mica should feel like the others.

## Tokens

- Use `--mica-*` variables, never raw hex, px radii or font stacks in app code.
- Spacing is in 4px steps (`--mica-space-1` to `--mica-space-16`). No odd values.
- Type has its own section below.

## Type

mica sets all type. Apps import `mica/base.css` and use the roles; they never load fonts or pick sizes of their own.

- Fonts: Google Sans Flex on wide screens and Roboto Flex on phones (`--mica-font-sans` switches between them at the `sm` breakpoint), Google Sans Code for code and IDs. All three ship inside the package (`fonts.css`, imported by `base.css`), so nothing loads from outside, and a browser loads only the face it uses. If the files fail, the stacks fall back to the system font.
- Type scale: Material 3's fifteen roles, `--mica-type-display-large` to `--mica-type-label-small`, each with its `--mica-tracking-*`. Body text is body-medium, list row titles body-large, secondary text body-medium in `--mica-text-2`, buttons, tabs and navigation label-large.
- Use a role, not loose sizes: `font: var(--mica-type-body)`. Roles set weight, size, line height and family together.

| Role       | Token                 | Size   | Weight | Line height | Use                         |
| ---------- | --------------------- | ------ | ------ | ----------- | --------------------------- |
| Display    | `--mica-type-display` | 36     | 700    | 1.15        | Landing and sign-in screens |
| Heading 1  | `--mica-type-h1`      | 28     | 600    | 1.15        | Page title, one per page    |
| Heading 2  | `--mica-type-h2`      | 20     | 600    | 1.15        | Sections                    |
| Heading 3  | `--mica-type-h3`      | 17     | 600    | 1.3         | Subsections, dialog titles  |
| Heading 4  | `--mica-type-h4`      | 15     | 600    | 1.3         | Panel and card titles       |
| Body large | `--mica-type-body-lg` | 15     | 400    | 1.6         | Reading: docs, long notes   |
| Body       | `--mica-type-body`    | 14     | 400    | 1.45        | App text, the default       |
| Label      | `--mica-type-label`   | 14     | 500    | 1.3         | Buttons, fields, menu items |
| Small      | `--mica-type-small`   | 13     | 400    | 1.45        | Meta: dates, counts, IDs    |
| Caption    | `--mica-type-caption` | 12     | 400    | 1.3         | Hints, kbd, tiny labels     |
| Code       | `--mica-type-code`    | 0.92em | 400    | 1.45        | Code, IDs, keys             |

- Letter spacing: set each role's own `--mica-tracking-<role>` with it, since a font shorthand can't carry it. `--mica-tracking-wide` only for uppercase labels, which should be rare.
- Weights: 400 text, 500 labels and buttons, 600 headings, 700 only for display. Nothing else.
- The raw scale (`--mica-font-size-2xs` to `-4xl`: 11, 12, 13, 14, 15, 17, 20, 28, 36) is there for components; app code uses roles. `2xs` is only for small secondary text beside other text, such as a time on a one-line calendar block.
- `base.css` styles headings, paragraphs, links, `small`, `strong`, `code`, `pre`, `kbd` and `hr` with zero specificity, and removes their margins so layouts own spacing.
- Numbers in tables and counts use `font-variant-numeric: tabular-nums`.
- Headings use `text-wrap: balance`, paragraphs `pretty`. Keep reading text under about 70 characters a line.

## Light and dark

- Both themes ship together. Never design one and leave the other.
- The theme follows the system by default; `data-theme` on any element forces it.
- Colors come from `light-dark()` in `tokens.css`. Add a new color there, with both values, or don't add it.
- Check contrast in both themes: 4.5:1 for text, 3:1 for icons and focus rings. The three text grays (`--mica-text`, `-2`, `-3`) all reach 4.5:1 on the page, surfaces and the muted fill in both themes, and a test keeps them there; `--mica-text-disabled` is the one gray below it, for controls that are off.

## Color

Gray is the base; color is for meaning. Use it where it tells the person something at a glance (what's done, what's late, what belongs to what, where they are) and nowhere else.

- Grays do almost everything. Steps 1-2 backgrounds, 3-5 fills, 6-8 lines, 9-12 text. They carry only a trace of the seed, on a page close to white in light mode and close to black in dark.
- The accent is the scheme's primary color: `--mica-accent`, with `--mica-on-accent` on top. It marks actions: the primary button, checked controls and focus. One primary button per view.
- Color comes from three places, and each means one thing:
  - **State**: `ok` (done, healthy, synced), `warn` (needs a look soon: in progress, at risk, high priority), `danger` (wrong, blocked, urgent, or an action that destroys something) and `info` (moving or waiting on someone: in review, syncing). State colors mean state only, never decoration or a label.
  - **Labels**: nine hues, `gray`, `red`, `orange`, `amber`, `green`, `teal`, `blue`, `purple`, `pink`, for things the person names and colors (tags, projects, habits, people). Label hues never mean state; a red label is just red.
  - **App accent**: the app's own color (`--mica-app-accent`), for its mark and for where you are: the current nav item's icon, the current row, the current tab, selected rows and cards. Set it once with `appAccent("teal")` on the root element. Without it, it follows the accent.
- Any component that takes a `color` (`Badge`, `Panel`, `ProgressRing`, `ProgressBar`, `IconChip`, `MonthGrid`, `YearGrid`, `HistoryStrip`, `WeekdayBars`, and `DayStrip`'s marks) takes a state or a hue by name. Prefer a name to a raw color: names come with checked shades.
- Status and priority always use their components: `StatusIcon` (in progress amber, in review blue, done green), `PriorityIcon` (urgent red, high amber, medium and low gray), `StatusDot` (synced green, syncing blue, delayed amber, offline red). The same state looks the same in every app.
- Each color has four shades, and each shade has one job:
  - the solid (`--mica-<state>-solid`, `--mica-label-<hue>`, `--mica-app-accent`) for dots, rings, bars and small filled marks;
  - the soft wash (`-soft`) behind chips, badges, selected rows and called-out panels, with normal text on top;
  - the text shade (`-text`) for short words in the color (a soft badge, a count, a mention), 4.5:1 on the page and on its wash in both themes;
  - the on-color (`--mica-on-<state>`, `--mica-on-label-<hue>`, `--mica-on-app-accent`) for icons, ticks and bold numbers drawn on the solid: white on most, dark brown on amber and orange, where white falls under 3:1.
    `colorShades(color)` returns all four. Any other CSS color gets mixed shades that aren't contrast-checked.
- Keep color small. Solid color goes on marks (a dot, a ring, a 2px bar, a filled day), never on a large surface. Washes go on small things (chips, rows) and on at most one called-out `Panel` per view, for something the person should act on or celebrate ("Streak at risk", "All done"). Body text stays gray.
- Never color alone. A state also has a word or a shape (an icon, a tick, a label), so it reads without color and for people who can't tell the hues apart.
- `--mica-gradient-warm` runs orange up into amber. Use it once on a screen, for a streak or a celebration, never as a background.
- Lines (`--mica-line`, `-strong`, `-hover`) are see-through, so they read the same on any surface: `line` for cards, dividers and floating layers, `strong` for field and control borders, `hover` for a field under the pointer. Prefer a thin line to a shadow to separate things.
- Highlighted items in menus, selects and lists fill with `--mica-hover`; pressed or on items with `--mica-press`.
- Selected text is `--mica-selection`, a pale yellow with black text.

## Layers

From bottom to top: page, panels, sticky bars, sidebar when it overlays the page, dialogs, floating layers, toasts, tooltips (`--mica-z-*`).

- A docked sidebar sits in the page and needs no layer; `--mica-z-sidebar` is for a sidebar that slides over content on narrow screens.
- Tooltips are the top layer so they can explain anything, including a toast or an open menu.

- Page, panels and floating layers are solid, so nothing bleeds through.
- Floating layers (menus, selects, popovers, the command palette, toasts) are solid `--mica-raised` with a `--mica-line` border and `--mica-shadow-popover`. The `--mica-glass*` tokens point at the same solid values; an app can set them back to a see-through color and a blur.
- Shadows are short and flat, offset downwards: `--mica-shadow-mini` under buttons and controls, `--mica-shadow-mini-inset` in wells (a switch track, a tab list), `--mica-shadow-card` under cards, `--mica-shadow-kbd` under key caps, `--mica-shadow-popover` under floating layers and dialogs.
- Lines are `--mica-line-width` (1px). `--mica-line-width-strong` (2px) marks a selected or dragged item, never decoration.
- Dialogs sit on `--mica-scrim` with a solid `--mica-raised` surface.
- Floating layers render at the top level (fixed position) so a parent's overflow can't clip them.

## Components

- Build a component in mica only when an app needs it, then use it everywhere.
- Native controls that can't be styled the same on every platform (select, menus) are replaced; native inputs, checkboxes and buttons stay native with mica styles.
- Sizes: controls 32 / 40 / 48 px (`--mica-control-sm`, `-md`, `-lg`: dense toolbars, the default, fields and touch). Menu and select items 44 px (`--mica-menu-item`); list rows 56 px, 72 with a second line, and 40 or 56 in a dense list (`size="sm"`); list headers and group heads 48 px.
- Buttons: one `primary` per view, for the main action. `secondary` for the rest, `ghost` in toolbars and headers, `danger` only for an action that destroys something. Labels are verbs ("Save", "Delete issue"), not "OK". While an action runs, use `loading` rather than disabling, so the label and width stay. Icon-only buttons are `ghost` with a `label`. Buttons are round and square their corners while pressed; a `ToggleButton` stays squarer, in `--mica-secondary`, while it is on.
- Text fields: outlined, Material's pick where a filled field would barely show on mica's faint backgrounds, 56 px high with 16 px corners (40 and 12 at `sm`). They always have a label, inside the field above the text (above the field at `sm`, beside it when `inline`); hide it only where the field's job is obvious (a search box with an icon). Placeholders show an example, never the label. Other controls get the same visible label: `showLabel` on `Select`, `Combobox`, `DateField`, `TimeField` and `SegmentedControl` (their labels are hidden by default for now, a later release shows them; `hideLabel` hides any field's label and wins over `showLabel`), or a `Field` around anything else (`mode="group"` for a row of toggle buttons or checkboxes, `inline` for properties panels and settings rows, with the same `labelWidth` on every row of a panel). Help text sits under the field; an error replaces it, says what to do ("Add a title"), and appears after the person leaves the field or submits, not while they type the first letter. On touch screens typed text is 16px (`--mica-font-size-touch`), whatever the field's size, because iOS zooms the page into anything smaller; mica components and `base.css` do this already.
- Text edited where it stands (a page's title, a checklist item): a `quiet` TextField, with `multiline` and `grow` so long text wraps. Keep the outline in forms, where people look for the fields. A `Select`, `Combobox`, `DateField` or `TimeField` in a line of text or a row of details is `quiet` too: it loses its box, icon and arrow, so its `placeholder` says what a press does ("Add due date").
- Several values in one field (watch terms, email addresses, times of day): a `TagField`. Enter or a comma adds one, and each tag's remove button names it ("Remove rover"). Say how to add one in the help under the field. Pass `normalize` when values have one right form (lowercase, a time), so doubles are caught. Pick from a fixed set with a `Combobox` instead.
- Highlighted text: when an app has its own short syntax in a field (labels, mentions, priorities, dates), pass `highlight` to `TextField` so each part shows in its colour as it is typed. The app owns the syntax and passes patterns to `findMarks()`; use a label hue per kind, the same hue the thing has elsewhere in the app. Marks are colour only, so say the syntax somewhere too (a hint under the field or in the empty state).
- Dialogs: only for a short task or a decision that has to happen before going on. Anything people read alongside their work goes in a Panel, docked beside the content when there is room, otherwise in a `Sheet` that slides over it. For an item opened from a list or board, put a `SidePanel` in a `SplitView`: from `xl` (1400px) it sits beside the content at a width people can drag, and below that it is a `Sheet` with the same props. On phones a Sheet is the whole screen; if the app's phone layout starts at another width, pass that as `fullscreenBelow` so the sheet changes with it. For a page's details, the ones a wide screen shows in a pane beside it, pass `bottom`: a phone then gets a bottom sheet over the page instead. Use `modal={false}` when the list behind should stay usable. Widths 400 / 490 / 720 px (`--mica-dialog-sm`, `-md`, `-lg`). The title says the task ("Edit ENG-41", "Delete ENG-41?"); footer buttons sit right, main action last, and a destructive confirmation names the thing and uses `danger`. A confirmation is an `alert` dialog: no close button, no closing by a click outside. Focus starts on the field marked `autofocus`, otherwise the dialog itself, and returns to what opened it.
- Icons: 14 px next to small text, 16 px by default, 20 px in empty states and on touch (`--mica-icon-sm`, `-md`, `-lg`). Stroke icons use a 1.5 px stroke (`--mica-icon-stroke`) and `currentColor`. Draw them with `Icon` from mica's set; an icon only one app needs is added with `addIcons()` in the same style (24 px grid, strokes, no fills), never a second icon library. Icons for activities and hobbies (a book, a dumbbell, a paddle) are in `mica/icons/extra`: add them with `addIcons(extraIcons)`. A thing the person picks an icon and a color for (a habit, a category) shows as an `IconChip` in front of its name. An app shows its own logo with `AppMark` (sidebar header, sign-in page, tab icon art), so every app's mark sits on the same tile shape.
- Keyboard hints: draw keys with `Kbd`, one cap per key, using the platform's symbols (⌘ ⇧ ⌥ on Apple devices, Ctrl elsewhere). `solid` inside menus and tooltips, `outline` in running text.
- Menus: actions first, destructive ones last after a separator. View options that are on or off are checkable items (`checked`), with `keepOpen` so several can change at once; one-of-a-set choices (sort order) are `radio` items. Shortcuts go in `keys`, never typed into the label. A value the item changes or counts ("−2h", "3 open") goes in `hint`, muted at the end of the row, as in the command palette. An `icon` goes before the label where it helps people find the item, or the menu's `icon` snippet draws one, such as a `StatusIcon`; the rows without one keep its space, so labels line up. A shortcut pressed as two keys in a row (N then P) is a list of steps, `[["N"], ["P"]]`. A long menu with kinds of action (move to, priority) gets a `heading` over each kind, in place of more separators. A row or card can carry its actions in a menu with `opensOn="context"` (right-click, a held touch, Shift+F10); keep the same actions on a visible button or in the open item too, since a held press is invisible.
- Badges: labels, tags and small states. `dot` (default) for labels in lists, `soft` for a state that needs to stand out (`color="warn"`), `outline` for neutral facts. Short codes and keys (a project key like ENG, a version) add `mono`; words stay in the sans. Labels pick from the nine hues by name; never use a state color for a label. A removable badge's button is named "Remove Bug", not "x".
- Progress: a `ProgressBar` where there is room (a project header, a checklist), a `ProgressRing` inline in rows and next to titles. A ring at 0 is only its track, so it never looks like a loading spinner. Show the numbers beside it ("12 of 31") when they matter; the bar alone is only a glance. A ring that does something (tick off a habit, add one) takes `onpress`; a second, less common action goes on `onlongpress` and is named with `longPressLabel`, because a long press is invisible until someone is told. Never put the only way to do something on a long press.
- A ring that marks a thing done (a habit, a daily check) can take `doneStyle="tick"` at 24px and up: full fills with the color and shows a check, with a short burst when it gets there. Pass `toggle` when a press marks it done or not done, so screen readers hear the state. Keep the plain ring for progress next to text.
- Checkboxes and switches: a `Checkbox` selects or ticks something off (round for to-dos and checklists, square for selection and settings that save with a button); a `Switch` turns a setting on or off at once. Labels say what is on ("Sync on cellular"), never "Enable".
- Toggle buttons: for a view option that is on or off ("Show completed", a star). Its name stays the same in both states; the pressed look says which.
- Segmented controls: two to five options that switch a view in place, drawn as Material's connected buttons: 2px apart, in tonal colors, the picked one darker and fully round. Give every option an icon or none; the picked one's is filled (`<Icon filled={option.value === view} />`), and with no icons it shows a check. `ToggleGroup` looks the same and lets several be on. More options, or ones that change data, use a `Select`.
- Filters over a list: a `FilterChip` for each thing to filter by ("Status", "Owner"), in a `ChipSet`, which scrolls sideways when the row is too long. Name it with a noun of 20 letters or fewer; once on, it shows what is picked and its x clears it. Use an array as its value when several can apply at once. Options that have an icon elsewhere in the app, such as a status, show it here too (`icon`). Filters apply as they are picked, with no Apply button. On a phone the options come up in a bottom sheet; set `sheetBelow` to where the app's phone layout starts. To switch the view itself, use a `SegmentedControl`.
- Status and priority: always drawn with `StatusIcon` and `PriorityIcon`, so the same state looks the same in every app. Pass `label=""` when the name is written next to the icon.
- Live state: sync, connection or a background job is a `StatusDot` with a word, never a colour alone ("Synced", "Offline"). Pass `live` so screen readers hear changes, and keep it small in a corner (the sidebar footer, a page header); show a toast only when the person has to act.
- Numbers: a summary number is a `Stat`. Say what is counted in the label, put the context in `unit` or `detail` ("of 31", "Since Monday"), and colour a change only when it is plainly good or bad news (`good`); otherwise it stays gray.
- Loading: while a list loads, show `SkeletonRows` in the shape of the rows that will arrive (the same `leading`, `description` and `end`), about as many as will come, so nothing jumps when they land. Other layouts build theirs from `Skeleton` pieces. Use them for a first load, not over content that is already on screen, and swap them for the empty state when nothing comes.
- Empty states: say what goes here and offer the same "New X" as the page header. See [interaction patterns](patterns.md#empty-states).
- Page headers: every page starts with a `PageHeader` holding its one `h1`; groups inside use `Subhead`. Actions order: view controls, then More, then the page's "New X" last. A page opened from another (a task from its list) takes `back`, and then at most two icon buttons on the right.
- Sidebar: the app's places in `NavSection`s, with one global "New" in its header. Counts show only what waits on the person. Let people collapse it to icons with `bind:collapsed`: Material's rail holds three to seven places with names of one word, so mark the person's own lists (projects, spaces) `secondary`, which keeps them for the wide sidebar, one press away. Below 760 px use `overlay`, opened from the header.
- Switcher: the current workspace, account or space at the top of the `Sidebar`, when the app has several. Each item gets a tile (`color` sets it, the first letter fills it) and an optional short id as its hint; manage actions go in `actions`. Give it a `label` that names what it switches ("Space").
- Tab bar: on phones, the four or five most used places. It floats over content, so leave room for it at the bottom of scrolling pages.
- Lists: rows are `ListRow`s inside a `ListGroup`, drawn as Material's segmented list: each row on its own tint, 2px apart, with large corners at the ends of the list. Set the list 16px in from the sides of the page (`padding: 0 var(--mica-space-4)`), so its edge lines up with the page title, and draw no border or background around it. In a box that has its own edge, `--mica-list-item-container: transparent` gives plain rows. The whole row opens the item; controls in the leading and end slots (a checkbox, a menu) work on their own. The row that is open now (in a side panel, or the page you are on) is `current`, and the keyboard row and rows picked for a bulk action are `selected`: both a soft app-accent fill with large corners, and only `current` says so to screen readers. Put app ids on rows as `data-*` attributes, not in classes. When there is room for several facts per row, `ListColumns` lines them up: a row of column names over `ColumnRow`s that share one grid, each column dropping out below a list width (`hideBelow`), the least important first. One column is the row's text, which opens it and takes the rest of the row; every other column gets a fixed `width`, because each row is its own grid and an `auto` column would size to its own row. A column whose cells vary, like labels or a project name, can take `width: "content"` instead: mica measures its widest cell and header and sizes the column to fit, up to an optional `maxWidth`.
- A thing's details (a panel beside a list, a settings page): one small `ListRow` (`size="sm"`) per detail, with its icon in `leading` and a `quiet` field as its text. With one field, a press anywhere on the row goes to it. Several that belong together ("Mar 2 to Mar 4") share a row, with a short word between them in `--mica-on-surface-variant`. A value picked in a menu is the row's own text: pass the `Menu`'s trigger props as the row's `trigger`. An empty value is the field's `placeholder`, or the row's text with `muted`, and says what a press does ("Add due date"). What a value can still take ("Add time", "Repeat") is a text button on the second line: a `ghost` Button at `sm` in `description`, two or three at most. The icon alone doesn't name the row, so where the value doesn't either, add an `aria-label` to `trigger` ("Labels: none"). In a panel, set `--mica-list-item-container: transparent`.
- New items in a live list (a feed, an inbox): don't push rows down under someone who is reading. Hold what arrives and show a `NewItemsPill` at the top of the list ("3 new posts"); its press puts them in and scrolls to the top. When the person is already at the top, put them straight in. Don't build pull to refresh: in a browser the page already pulls to reload, and a second gesture fights it; offer a Refresh button or command where people want to check now.
- Cards: a `Card` for each thing in a grid of things (projects, habits, areas). With `onclick` or `href` the whole card opens it, under one short name (`label`, the thing's name); put buttons on the card only for a quick action that doesn't need the open view, since they sit above the card's own press. The card that is open beside the grid is `selected`, ringed in the thing's own hue (`color`), or the app accent when things have no hue. Lists of many things stay `ListRow`s.
- Pictures of things (a video, an article, a product): a `MediaThumbnail` at one shape per list, 16:9 for video and articles, square for products and people. It crops to fill, so nothing stretches. Give it the source's own image as `fallbackSrc`; with neither, an icon fills the space so rows stay lined up. A video's length goes in `duration`. Leave `alt` empty when the row's text already says what the picture shows.
- Links people keep (pinned references, a project's docs, sources): a `LinkChip` each, in a wrapping flex row with a `--mica-space-2` gap at the top of the page they belong to. Name it with the page's own title; the domain follows on its own, so leave it out of `label`. Pass the site's icon as `iconSrc` only when the app already has it: mica never asks a third-party icon service. Links outside the app open in a new tab (the default); links within it pass `newTab={false}`. Unpinning is the chip's `onremove`, with an "Undo" toast rather than a question.
- Boards: every drag has a keyboard way too (Shift+arrows on the focused card). The app owns the data: `onmove` tells it where the card went. On touch screens a swipe scrolls the board, a tap opens a card and a short hold picks it up; a `DragHandle` shows people where to hold. Controls inside a card keep their own clicks and keys.
- Toasts: confirm what happened out of view, offer "Undo" instead of asking first, and keep failures (`problem`) until dismissed. One `Toaster` per app.
- ConfirmDialog: only when undo can't work; the title names the thing, the button repeats the verb. See [interaction patterns](patterns.md#confirmations-and-destructive-actions).
- Forms in dialogs: `onsubmit` on the `Dialog` and `type="submit"` on its main button, so Enter saves. See [interaction patterns](patterns.md#forms).
- Quick-add: creating opens a `headerless` Dialog near the top with one title field, then "More options" for the full dialog. See [interaction patterns](patterns.md#creating-things).
- Combobox: when there are too many options to scroll (projects, people, labels) or new ones can be made on the spot. Fewer than about ten fixed options use a `Select`.
- Command palette: Cmd/Ctrl+K opens it everywhere. Every action in a menu or header is also a command, under the same words. Enter does the obvious thing (open, run); a second way goes on ⌘↵ (open in a panel or new tab) and a third on ⌥↵ (copy a link), one more on ⇧↵ when a row has a quick change (archive, move), and `hints` shows them for the highlighted row. A row can end in a muted `hint` (its state or a count) so people can tell rows apart before they open one.
- Dates and times: values are plain "YYYY-MM-DD" days and "HH:MM" times, with no time zone. Show dates in words ("Tue, Dec 8"); add the year only when it isn't this year.
- Moments: when something happened (a post, a sync, a comment) shows as a `RelativeTime`, said short ("now", "5m ago", "3h ago", "2d ago"), with the full date and time in its tooltip. Past a week it shows the date, since "23d ago" makes people count. It follows the clock on its own, so leave `now` out unless the app counts from another time.
- Lengths of time: values are whole minutes. Show them short with `formatDuration` ("45m", "1h 30m"); pass `dayMinutes` only where people think in days, so 40 hours stays "40h". Ask for one with a `DurationPicker`: the presets cover the usual lengths, and the typed field takes anything else (`parseDuration` reads it).
- Markdown and other text you don't control: put it in `class="mica-prose"` from `mica/prose.css` rather than styling elements by hand. A page people read, like a long note, adds `large` for Material's body-large, in a column of about 60 characters.
- Year grid: a year at a glance for habits and streaks. Every day has a name for screen readers ("Mon, Dec 7, 2026: done").
- Days: a `DayStrip` to pick a day of this week and see what was done on it, a `MonthGrid` for how each day of a month went, a `YearGrid` for the year, and a `HistoryStrip` for the last weeks in one line, in a list row or a column that has the room. `WeekdayBars` shows which days of the week go well, beside `Stat`s for the streak and best run. Use the thing's own hue for done days, so a habit reads the same in all four.
- Day levels: `MonthGrid`, `YearGrid` and `HistoryStrip` take each day as a level from 0 (nothing) to 1 (all of it), which deepens the fill, `"rest"` for a day left out on purpose (hatched) and `null` for a day that doesn't count. Give `describeDay` the app's own words for a day ("30 of 40 minutes"); the default names the date and the level. Weeks can start on any day, `weekStart` 0 (Sunday) to 6. A `MonthGrid` day can take a second action beside `onselect`, like skipping it: `onalternate` runs on Alt-click, Alt+Enter and a long press on a touch screen, and `alternateLabel` says what it does.
- Comparing amounts: a `BarList` for a few named amounts side by side (time per area this week, visits per source), largest first unless the order means something. Use the split for two parts of one amount (work and personal) and say what they are in `detail` or a legend; one color per bar, the thing's own hue where it has one. A note under a bar is for something to act on ("Nothing in 9 days", in warn), not a second value. Give an item a `limit` (a budget) to mark it on its bar; the part past it is drawn in danger and the value turns danger too.
- Trends: `Sparkbars` beside a number (a `Stat`, a card's total) to show where it's heading, about eight bars of the same span (weeks, days), the newest last and marked in the thing's color. It's a glance, never the only place a number is; say the span in its label ("Last 8 weeks"). Give it a `limit` when the number has a cap: bars over it take the danger color and a faint line marks the cap.
- Running timer: one `TimerBar` where the person will see it (top of the sidebar, above the tab bar on phones), never more than one.
- Actions on every row of a dense list (remove, rename, more): give the button `class="mica-reveal"` and it shows only while the pointer or the focus is in its row. It keeps its room, so nothing moves, and always shows on touch screens. A ListRow and a ColumnRow need nothing else; a row of your own takes `mica-reveal-scope`. Keep the action somewhere visible too when it is the main one.
- Starting a timer: a `TimerToggle` on each row or card that can be timed, with `reveal` in dense lists so it shows on hover and while running (a `DragHandle` takes `reveal` too). One timer runs at a time: starting one stops the other, and the app says so only through the `TimerBar` changing.
- Counts with a bar: `ProgressCount` for how many of a few things are done (sub-tasks, checklist items), as `value` of `max`. Short form on list rows, long form on cards and in panels.
- Capacity: a `CapacityMeter` for an amount against a limit people set themselves (hours a week, a budget): used solid, the rest of the plan light, the part past the limit in the danger color, since going over is the thing to see. Warn, don't block: the meter shows it, nothing stops the person. A limit that isn't set is an outline with words that say how to set it ("Set your hours"), never a made-up number. `size="sm"` for a sidebar or a phone.
- Estimates: an `EstimateBar` beside a row for time spent against its estimate (its `limit`), the overrun in the danger color. No estimate is an outline, never a guess. Use `text={false}` where the amounts already show elsewhere on the row.
- Limits: a `SlotMeter` where the app keeps a cap on how many things are on at once (active areas, work in progress, seats), next to the heading of the list it counts. Say what happens at the cap where people add one, rather than only filling the last bar.
- Meter props: every bar on a scale speaks the same names. `value` is the amount done or used (solid), `planned` the total expected with `value` included (light past `value`), `max` the end of the bar (amounts past it are cut off) and `limit` a threshold an amount may pass (a budget, an estimate, a cap), drawn with a tick and the part past it in danger. Use `max` when the end of the bar is the end, `limit` when going over is possible and worth seeing. Over is always danger, SlotMeter included.
- Parent line: a `ParentLine` under a sub-task that is shown away from its parent. Leave it out when the sub-task sits right under its parent.
- Nested rows: `TreeRow` for things that sit under other things in a list (sub-tasks). Right unfolds, Left folds, and Left on a child moves to its parent.
- Sub-lists on cards: a `CardDisclosure` at the bottom of a card opens its sub-tasks inside the card. Ticking one there doesn't open or drag the card.

## Layout

- Sidebar 240 px, within the 220 to 360 px of Material's expanded navigation rail (`--mica-sidebar-width`; 360 is the full navigation drawer), or 80 px collapsed to icons (`--mica-sidebar-collapsed-width`), top bar 64 px, Material's small top app bar (`--mica-header-height`).
- Reading text stays within `--mica-content-width` (720 px); whole pages within `--mica-page-width` (1200 px).
- Breakpoints, as min-widths: `sm` 640px, `md` 900px, `lg` 1200px, `xl` 1400px. CSS variables can't be used in `@media`, so write these numbers in stylesheets, and use `breakpoints` or `media("md")` from mica in code.
- Below `sm`: one column, and the sidebar slides over the page. From `md`: the sidebar docks. From `lg`: a side panel can sit next to the content. From `xl`: `SplitView` keeps an open item's panel beside the list or board, so the content stays in view and usable while the item is open.
- Radius: list rows 4 inside a list, 16 at its ends and on a selected row (`--mica-shape-extra-small`, `-large`), 16 for text fields, 12 at `sm` (`-large`, `-medium`), round for buttons (`-full`), 6 for checkboxes and small controls (`--mica-radius-sm`), 12 for popovers (`-xl`), 16 for cards and panels (`-2xl`), 20 for dialogs (`-3xl`). Menus and select lists have Material's own: 16 around (`--mica-shape-large`), 12 on a chosen item (`-medium`) and 4 on the others (`-extra-small`), with dividers that stop short of the edges.
- Sizes: controls 32 / 40 / 48 px (`--mica-control-sm`, `-md`, `-lg`), menu and select items 44 px (`--mica-menu-item`), list items 56 and 72 px (`--mica-list-item`, `--mica-list-item-two-line`).
- Small parts come from tokens too: badge pills and key caps 18 / 22 px (`--mica-chip-sm`, `-md`), checkbox and radio boxes 16 / 20 px (`--mica-check-sm`, `-md`), icon chips and app marks 28 / 36 / 40 / 52 px (`--mica-tile-sm` to `-xl`), icons 14 / 16 / 20 / 24 px (`--mica-icon-sm` to `-xl`). Layer widths (`--mica-popover-*`, `--mica-menu-*`, `--mica-combobox-*`), the Board column (`--mica-board-column-width`, and `--mica-board-column-min-width` it shrinks to), the tree step (`--mica-tree-indent`) and the TabBar (`--mica-tab-bar-*`) are tokens as well, so a new component reaches for one before writing a number.
- A button or a segment shows its shortcut (`shortcut`, an option's `hint`) in a tooltip on hover and keyboard focus, never drawn on it. A menu or palette row shows it at its right edge.
- Disabled: a whole control fades to `--mica-disabled-opacity` and shows a not-allowed cursor; an item inside a menu or list keeps full opacity and uses `--mica-text-disabled`. Prefer hiding an action that can never apply to showing it disabled.
- Muted: done work that stays in view, such as a done card, fades what's on it to `--mica-muted-opacity` and keeps working; a row in a list only greys its text.
- Headers wrap before they overlap. A long title truncates; actions never cover each other.

## Motion

- Short and quiet: 100 ms (`--mica-duration-fast`) for hover and press, 150 ms (`-base`) for menus and popovers, 200 ms (`-slow`) for dialogs, sheets, accordions and sidebars sliding in.
- Floating layers and dialogs fade in from `--mica-enter-scale` (95%); pressed buttons shrink to `--mica-press-scale` (98%).
- Things that make room for each other, such as a sidebar that collapses beside the page: 500 ms (`--mica-duration-long2`) with `--mica-easing-spatial`, Material's standard spring.
- Easing: `--mica-ease` for hover, press and small moves; `--mica-ease-out` for things arriving; `--mica-ease-in` for things leaving, which should also be a little faster than they arrived.
- Pages change with `pageTransition` (see [interaction patterns](patterns.md#moving-between-pages)): a short slide for a level in or out, a full slide between neighbors, and a card that grows into its page for a moment worth it.
- Something that stays on screen while it moves or grows a long way takes `--mica-easing-emphasized` over `--mica-duration-long2` (500 ms), and comes back faster than it went. Never a bounce.
- Fade one thing out before the next fades in, so two never show through each other.
- Animate opacity and transform only.
- Respect reduced motion: a short fade in place of a slide or a scale, and nothing that repeats. The tokens set durations to 0 for it, which stops loops too; what arrives or leaves takes `max(<duration>, var(--mica-reduced-fade))` and multiplies its distance by `var(--mica-motion)`, and `motionSafe` does the same for a Svelte transition.

## Accessibility

- Every interactive element is reachable by keyboard and shows `:focus-visible`: a 3px ring in `--mica-secondary`, 2px off the control (`--mica-focus-outline`, or `--mica-focus-ring` as a box-shadow). Fields show it as 3px in `--mica-primary` inside their edge; a field of your own can use a primary border and `--mica-focus-field`.
- Menus and selects follow the WAI-ARIA patterns: arrows move, Enter picks, Escape closes and returns focus.
- An open layer owns the keyboard: the keys it handles, typeahead and search typing included, never reach the app's single-key shortcuts. Chords with Cmd, Ctrl or Alt still reach the app. Custom layers get this from `containKeys`. An open Dialog keeps all its keys from the app's shortcuts on `document` and `window`, while key handlers on elements inside it still work.
- Icon-only buttons get an `aria-label`.
- Never use color alone to carry meaning; pair it with a label or shape.
- Touch targets are 48 px on touch screens, as Material asks. Smaller controls keep their looks and grow their press area instead: mica's do it already, and an app's own small button takes the class `mica-touch-target`. Leave 8 px between controls side by side.

## Writing

- Sentence case everywhere: "Move to project", not "Move To Project".
- Buttons say what they do, verb first: "Create issue", "Delete".
- Short. One line for empty states and toasts. No exclamation marks.
- Say what happened and what to do: "Couldn't sync. Retrying."
- Destructive dialogs name the thing and the consequence: "Delete ENG-12?" then what goes away.
