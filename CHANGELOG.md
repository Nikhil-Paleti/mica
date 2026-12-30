# Changelog

Every release of mica. Versioning rules: [docs/versioning.md](docs/versioning.md).

## Unreleased

- **mica for Flutter apps.** The repo has a Dart package in `flutter/` that gives Flutter's own Material parts mica's colors, font and shapes: set `theme: MicaAccent.blue.light` and `darkTheme: MicaAccent.blue.dark`, in any of the eight accents. A phone gets larger text and taller rows, and a computer the web's sizes. `MicaLabel` has the label colors, `micaCode` is Google Sans Code for code and IDs, and there are small parts for lists and days: `MicaListRow`, `MicaRowActions`, `MicaStatusCircle`, `MicaWeekStrip` and `MicaSegmentedBar`. `MicaFrame` is the frame around an app's pages: a menu that shrinks to its icons, a search bar and a rounded panel in a wide window, and a search bar, a menu and tabs on a phone. The colors come from `tokens.css` and `accents.css`, so they can't drift from the web's. [Flutter apps](docs/flutter.md) says how to add it. The npm package doesn't contain it, and nothing changes for web apps.
- **A guide for Apple apps.** [Apple apps](docs/apple.md) sends iPhone, iPad and Mac apps to the Flutter package, and says how a Watch app takes mica's colors and font. Nothing changes for web apps.
- **mica's colors for Apple apps.** The repo is a Swift package too: add it in Xcode, set `.micaAccent(.blue)` on the root view and use `MicaColor`, light and dark, in all eight accents. The colors come from `tokens.css` and `accents.css`, so the web and Apple apps can't drift apart. The npm package doesn't contain it.
- **Google Sans Flex for Apple apps.** The Swift package brings the web's font: `.micaFont(.body)` on the root view, and `.micaFont(.title3)` or another of Apple's text styles where text needs one. It follows the text size and Bold Text settings. It adds about 280 KB to an app.
- **Google Sans Flex on phones too.** One text face at every width. Roboto Flex is no longer in the package. A phone now loads 94 KB for text (Latin), where Roboto Flex was 57 KB. `--mica-font-web` and `--mica-font-app` are deprecated and both mean `--mica-font-sans`; they go in 0.25.0. If your CSS sets `--mica-font-sans` to one of them to keep one face, delete that line.
- **Fix: segmented buttons keep their words whole on narrow phones.** Where a `SegmentedControl`, `ToggleGroup` or `DurationPicker` is short of width, its buttons give up the space at their sides, down to 8px, before any label is cut, as Material asks. Nothing changes where they fit.
- **Breaking: `SplitView` is removed**, and with it a `SidePanel` that sits beside the page, its `focusOnOpen` prop and the `panel-open` icon. No app used them. Open an item on a page of its own or in a `Sheet`; to keep something beside the page all the time, put a second `Panel` in the `.mica-frame`. A `SidePanel` outside a `SplitView` works as before, as a `Sheet` with the same props.
- **The mouse brushes the snow aside.** Move it through the pile and the snow there clears, and the characters standing on it come down with it. The falling flakes slowly fill it back in. A finger doesn't clear it, and neither does a mouse for visitors who ask for less motion.

## 0.23.16

A sidebar that collapses to icons, holiday themes in one line, and mica's new logo. Apps on 0.23.14 or 0.23.15 can move to `#v0.23.16` with no edits.

**If your site calls `snow()`,** it now lies over the page, piles up and has characters. To get later themes without a new version, load the hosted file below and remove the `snow()` call: with both, it snows twice.

**If your app shows mica's logo,** it changes with this version. The files in `mica/logo/` keep their names.

- **A `Sidebar` can collapse to icons.** Give it `bind:collapsed` and a menu button at its top turns it into Material's narrow navigation rail, 80px wide: each item's icon over its name, its count as a badge. Mark a `NavSection` `secondary` to keep it for the wide sidebar. New with it: `brand` for the app's logo and name beside the button, `labels` for the button's names, and `collapsed` as an argument of the `header` and `footer` snippets. Without `collapsed` nothing changes.
- **A `SidePanel` beside the page opens and closes smoothly.** In a `SplitView`, it slides in and the page gives it the room, or takes the room back, with Material's spring, where both used to jump. Dragging its edge still follows the pointer. The new `panel-open` icon is for a button that brings a closed panel back.
- **Fix: a `quiet` `Select` or `Combobox` no longer cuts its text** inside something that is only as wide as the field, such as a label in a toolbar. "Python" could show as "Pyth". Fields without `quiet`, and quiet fields that are a `ListRow`'s text, keep their widths.
- **mica has a new logo**: the same hexagon in three layers, now on a slant, in violet, pink and cyan. `mark` and `wordmark` still take the text color, and the `-accent` versions and the favicon have the three colors.
- **Holiday themes in one line.** A website or an app can load `https://nikhil-paleti.github.io/mica/holiday/v1.js` and get the snow, and any theme added later, with no version to move to. [Theming](docs/theming.md#holiday-themes) has the line and what a security policy must allow.
- **It snows every year**, from the Monday of Black Friday's week through January 10, by the visitor's clock, with no date to edit. `on` in `snow.json` still turns it off everywhere. A switch file of your own no longer needs `lastDay`.
- **Snow lies over the page and piles up.** It is blended in front of the page, so app panels don't hide it, text shows through and it takes no clicks. It collects in a low drift along the bottom of the window. Visitors who ask for less motion get a still drift, where they had no snow before.
- **Characters in the snow.** A snowman, a penguin, a fox and a polar bear stand in the drift. Each ducks into the snow while text, a picture or a control is where it stands.

## 0.23.15

Snow for websites. Apps on 0.23.14 can move to `#v0.23.15` with no edits.

- **It can snow on your website.** Call `snow()` from `mica/utils/snow` in the browser, and light snow falls behind the page. `snow.json` in mica's repo turns it on or off for every site at once and says when it ends. Visitors who ask for less motion don't get it.

## 0.23.14

Rows for a thing's details: an icon and a value you change in place. Apps on 0.23.13 can move to `#v0.23.14` with no edits.

- **`Select`, `Combobox`, `DateField` and `TimeField` can be `quiet`**, as a `TextField` can: they read as the text around them, with no box, icon or arrow, until the pointer or the focus is on them. For a value in a line of text or a row of details. Without `quiet` nothing changes.
- **A `quiet` `TextField` looks disabled when it is,** and takes presses 48px high on touch screens, as the other quiet fields do.
- **A `ListRow` can hold `quiet` fields as its text**, for a thing's details: an icon in `leading` and the value beside it. With one field, a press anywhere on the row goes to it, and hover and focus show on the whole row. Several share a row and wrap. A past date in a `DateField` with `warnPast` turns the row's icon red with it.
- **A whole `ListRow` can open a `Menu` or `Popover`**: pass the props from its `trigger` snippet as the row's new `trigger`. They go on the row's button, so its name, state and keys are right for screen readers.
- **A `ListRow`'s second line can hold small text actions**, such as "Add time": `ghost` Buttons at `sm` in `description`. They line up with the text above, wrap, and work on their own.
- **Fix: a press on a row's icon opens the row.** On a `ListRow` that opens, the icon in `leading` or `end` did nothing. Controls there still work on their own.

## 0.23.13

Clicks beside a field's text now work. Apps on 0.23.12 can move to `#v0.23.13` with no edits.

- **A `Combobox`'s arrow works.** A press on the arrow, or anywhere in the field beside the text, opens the list, and another one closes it. Before, only the text itself opened it.
- **A click on a `TimeField`'s clock icon, or beside the time, puts you in the field**, on the hour. Before, it did nothing.
- **A click on a `TextField`'s icon, or beside its text, puts the cursor in it.** Before, it did nothing. A button or link in the `icon` or `end` slot keeps its own click.

## 0.23.12

Light backgrounds that match their buttons, and icons in menus. Most apps on 0.23.10 or 0.23.11 can move to `#v0.23.12` with no edits.

**If your app sets a `theme-color`,** or keeps its own copy of the light page color, `#fdfcff` becomes `#fbfcff`. **If it has a seed of its own,** print its block again with `./dev.sh theme '#yourseed'` and paste it over the old one.

- **Light backgrounds no longer lean pink.** Every gray (page, containers, frame, lines, text) now has its accent's own hue, so blue buttons sit on a faint blue instead of a pinkish gray. They are as light as before and equally faint in every accent, which makes red, orange, yellow and magenta fainter than they were. Dark surfaces move by a step or two of 255.
- **A `Menu` item can have an `icon`** before its label, by name: `{ label: "Rename", icon: "edit", onselect }`. In a menu where some items have one, the others keep its space, so labels line up. For an icon of your own, such as a `StatusIcon`, pass an `icon` snippet to the `Menu`, as in a `Select`; it is given the item. Menus without icons look the same as before.
- **A `FilterChip`'s options can have icons**, in its menu and in its sheet on a phone: an `icon` snippet that is given the option, as in a `Select`, or an option's own `icon` by name.

## 0.23.11

Filter chips, for filtering a list. Nothing else changes, so apps on 0.23.10 can move to `#v0.23.11` with no edits.

- **FilterChip**, for filters over a list: Google's filter chip with a menu. Outlined with an arrow while off; on, it is filled, shows what is picked and has an x that clears it. Pass an array as its `value` to let several be picked. On a phone it opens a sheet from the bottom.
- **ChipSet**, a row of chips 8px apart that scrolls sideways when it doesn't fit.

## 0.23.10

Two small fixes to text fields. Apps on 0.23.9 can move to `#v0.23.10` with no edits.

- **A narrow search field shows its whole hint.** The clear button takes no room until you type, and a hint that is too long for any `TextField` ends in "…".
- **A `TagField`'s hint and typed text line up with its tags** and label when they are on a line of their own; they were 4px to the right. At `sm` it has the same 12px sides as a small text field, so its tags sit 3px further in.

## 0.23.9

Every component that Google has too now follows its newest Material 3 specs. Most of what changes is lists, buttons, fields and the phone bar. No props or exports change.

**In an app with lists:** remove any border or background it draws around a `ListRow`, `ColumnRow`, `TreeRow` or `ListGroup` list, and give the list `padding: 0 var(--mica-space-4)`, so its edge lines up with the page title. In a box with an edge of its own, set `--mica-list-item-container: transparent` for plain rows.

- **Lists are Google's rounded lists.** `ListRow`, `ColumnRow`, `TreeRow` and `ListGroup` lose their dividers and gray headers: each row sits on a tint of its own, 2px apart, with 16px corners at both ends of the list and 4px between. The open row is a rounded fill with no bar on its left, so `selected` and `current` look the same. Icons in a row are 20px and 12px from the text (was 16). New token `--mica-list-item-container`, the row's tint.
- **Loading rows are as tall as the rows they stand for.** `SkeletonRows` was 37px a row (56px with a second line) where a `ListRow` is 56px (72px), so a list jumped when it loaded.
- **Segmented buttons are Google's connected buttons.** `SegmentedControl`, `ToggleGroup` and `DurationPicker` lose their outline: the buttons sit 2px apart in the soft tonal color, and the picked one is darker and fully round. Icons are 20px (were 18), and the check shows only where there is no icon. In a `SegmentedControl` with icons, fill the picked one's: `<Icon filled={option.value === view} />`.
- **Buttons are Google's newer ones.** `Button` has 16px sides (was 24; 12 on an icon's side) and 20px icons (were 18), squares its corners while pressed, and lifts a little on hover when it has a fill. `ToggleButton` is round in the soft color while off, squarer and darker while on. `--mica-icon-button` is 20px, and `--mica-state-focus` and `--mica-state-pressed` are 10% (were 12).
- **Text fields are rounder, with the label inside.** `TextField`, `TagField`, `Select`, `Combobox`, `DateField` and `TimeField` have 16px corners (12 at `sm`), a soft fill on hover and a 3px ring inside the edge with focus. The label sits small above the text, or in its place while the field is empty, so a form gets 28px shorter per field. `sm`, `quiet` and `inline` fields keep it outside. `--mica-focus-field` is now drawn inside the edge.
- **The tab bar is 64px high** (was 80), with a smaller pill and the current label in the secondary color. An app that leaves its own 80px for it should use `--mica-tab-bar-height`.
- **Sliders are Google's newer slider:** a 16px track in two colors, a slim handle with a gap around it and a dot at the open end. They are 44px high (were 24), 32 at `sm` (were 20).
- **Progress bars and rings leave a small gap** between the done part and the rest, on a track in the soft color, and a bar ends in a dot.
- **`Accordion` is Google's expanding list:** rounded rows on a light tint, with the arrow in a circle. Disabled titles are readable again.
- **`CommandPalette` is Google's contained search:** a round search bar, each group's results in a rounded shape of its own, and the highlighted one in the soft accent color.
- **The sidebar follows Google's expanded rail:** 8px between icon and label (was 12), and the current item isn't bold any more. On a phone it is one shade and one shadow step up.
- **`SplitView` shows a drag handle** on the edge you drag, and that edge is easier to catch on touch.
- **Small details:** `LinkChip` and `DateField`'s shortcuts have 12px corners and a softer outline, `PageHeader` has no line under it, the line under `Tabs` is the divider color, a `Tooltip` can be 320px wide (was 280), `CanvasToolbar` is 64px high on wide screens (was 56), `NewItemsPill` has a button's sides, and a disabled segment is a shade lighter.

## 0.23.8

A color picker, so people can choose an app's color in its settings, rounder menus, and three fixes.

- **AccentPicker**, for an app's settings: a row of the eight colors in `mica/accents.css` to pick the app's own from. It reports the choice, and [theming](docs/theming.md#let-people-pick) shows how to apply it, remember it with no flash, and give each workspace its own.
- A `Button`'s `shortcut` and a `SegmentedControl` option's `hint` show in a tooltip, on hover and keyboard focus, instead of as key caps on the control. Nothing to change in an app. A button in a `Tooltip` of yours shows only that one: put the keys in its content if they should show. The classes `mica-button-shortcut` and `mica-segmented-control-hint` are gone.
- `Tooltip` opens on keyboard focus only, so it no longer shows when a click sends focus back to its trigger. New `triggerId`, for a trigger with an `id` of its own.
- A `NavItem`'s drag handle no longer hangs over the item's edge and icon. It shows only with keyboard focus, in the icon's place. By pointer and touch the whole item drags, as before.
- A `Menu` is as high as its items and scrolls only when the window has no room for them. It stopped at 420px. Set `--mica-menu-max-height` to cap it again.
- `Menu`, `Switcher` and the lists of `Select` and `Combobox` have the shape of Material's newer menu: 16px corners, a rounded highlight set in from the edges (12px corners on the chosen item), dividers that stop short of the edges, 44px items and a slightly lighter surface. Nothing to change in an app. New token `--mica-menu-item` (44px); `--mica-combobox-max-height` goes from 280px to 286px, so a long list shows half of its next item.

## 0.23.7

Every app's look changes: backgrounds are closer to white or black, and text stands out more.

- **Every app's background is closer to white or black, and its text stands out more.** The page is `#fdfcff` in light (was `#faf8ff`) and `#0f1116` in dark (was `#121318`), with a faint tint of the app's color, as on Google's own websites. Text is darker in light and brighter in dark, at about 17:1 on the page, and secondary text, lines, field borders and grays lose most of their tint. Buttons, links, selected items and everything else colored stay Google's own. Apps that pasted a scheme from `./dev.sh theme` print it again to get the same.
- **The accents are made the same way.** With `mica/accents.css` and an accent set, the page takes a faint tint of it in place of 0.23.6's pure white and pure black, equally strong in all eight. Blue is mica's own colors again. The file is 3.3 KB zipped (was 1.8).

## 0.23.6

Accents sit on pure white and pure black pages, and one fix for search fields.

- **Accents sit on pure white and pure black.** With `mica/accents.css` and an accent set, the page is `#ffffff` in light (was tinted, `#faf8ff` in blue) and `#000000` in dark (was `#121318`), and surfaces, lines and text are plain gray, which reads better and suits OLED screens. Buttons, links, selected items and everything else colored stay Google's own. The file is 1.8 KB zipped (was 3.4). An app that sets no accent keeps the colors it has.
- **Fix: the x in a search field is mica's.** On a TextField with `type="search"`, Chrome, Edge and Safari drew their own x, blue in Chrome whatever the accent. It is now the close icon in the color of the field's other icons, in every theme and accent, and it no longer shows in a field that can't be edited. Firefox draws no x.

## 0.23.5

Every color is now exactly what Google's own tools make from the seed.

- **Colors are exactly Google's.** mica's own colors, and every scheme `./dev.sh theme` prints, are Material 3's default scheme with nothing changed: a softer blue (`#495d92`, was `#0856cf`) and a page, surfaces, lines and text with a faint blue tint (the light page is `#faf8ff`, was white). This takes back the clearer blue and plain grays of 0.22.1. Apps that pasted a scheme print it again to get the same.
- **The accents follow Google too.** All eight in `mica/accents.css` are the same default scheme, so their buttons and links are softer than in 0.23.4, and each now tints the gray scale as well. Blue is mica's own. The file is 3.4 KB zipped.

## 0.23.4

Eight colors to choose from, for a site that wants more than one, and a thinner scroll bar.

- **Ready-made accents.** The optional `mica/accents.css` has eight color schemes, set with `data-mica-accent="violet"` on `<html>`, and `accents` from `mica/foundations` lists their names. [Theming](docs/theming.md) shows how to pick a random one on every load with no flash. Apps that don't load it don't change.
- **The scroll bar is thinner:** a round 4px thumb, the size of Material's thin one, in an 8px strip a mouse can grab. It was 8px in 12px, so content gets 4px back.

## 0.23.3

- **Fix: a Board card dropped on the exact middle of another moves.** In another column it stayed where it came from; now it goes above the card it is dropped on. The same for ListDrag groups side by side.
- **Scroll bars are Material 3's:** a round 8px thumb in the outline color with no arrows, in Chrome, Edge and Safari; Firefox takes the colors. The bar takes 12px (Chrome's thin bar took 10px). The `--mica-scrollbar-*` tokens work as before.

## 0.23.2

One fix for dragging. Take it with 0.23.1's Sidebar.

- **Fix: the first click after a drop works.** With `reorder={false}` on a ListDrag, new in 0.23.1, the click after each drop did nothing, wherever it was. The same happened in Chrome after a ListDrag row or a Board card was let go where it started.

## 0.23.1

Two small additions to the Sidebar: a section's caption can open a page of its own, and a row can be dropped on another item. Nothing looks different until you use them.

- **NavSection's caption can open a page.** `href` or `onclick` makes it a link, and `active` marks the current page. The new token `--mica-nav-caption-height` sets its height apart from the items'; by default they stay the same. On a NavSection with a `title`, `onclick` is now the caption's own; it used to listen on the whole section.
- **Drop a row on a NavItem.** In a `ListDrag`, a NavItem with a `key` takes rows, open or folded, and nested ones with a `dragId` and a `handle` can be dragged, by pointer, touch or keyboard. `reorder={false}` on ListDrag is for rows that move between groups but have no order in them. New label `over` ("Over Projects").

## 0.23.0

Moving between pages the Material way, and the pieces a full page needs: page transitions, a PageHeader that goes back and reacts to scrolling, a reading size, bottom sheets on phones, text edited where it stands and row actions on hover. Boards, canvas cards, durations and the Sidebar gain small options, and several drawing faults are fixed. Reduced motion now fades. One look changes on its own: a `sticky` PageHeader fills on scroll, and at `size="lg"` it collapses. The token names deprecated in 0.22.0 keep working through 0.23.x and are removed in 0.24.0, one minor later than planned, so nothing is removed here.

- **Motion tokens for large moves.** `--mica-easing-emphasized`, Material's curve for something that stays on screen while it moves or grows, and `--mica-duration-long2` (500ms), the time Material pairs with it.
- **Reduced motion fades instead of jumping.** With the system's reduced motion on, dialogs, sheets, menus, lists, tooltips, toasts, folds and the overlay Sidebar now fade for 100ms where they appeared and vanished at once. Nothing slides or scales, and every `--mica-duration-*` is still 0ms, so an app's own loops stay still. `motionSafe` gives that fade in place of a transition of no length. For your own CSS: `--mica-reduced-fade` (100ms with reduced motion, otherwise 0ms) and `--mica-motion` (0, otherwise 1).
- **Fix: the scrim fades out.** Behind a dialog or sheet it vanished at once on closing.
- **A reading size for Prose.** `class="mica-prose large"` sets long text in Material's body-large (16px on 24px), with headings a step up.
- **Bottom sheets on phones.** `bottom` on `Sheet` and `SidePanel` makes them Material's bottom sheet below `fullscreenBelow`, instead of the whole screen: as tall as the content, half the screen at first, with a drag handle that opens the rest and closes it, by drag, press or key. Wider screens don't change. New label `handle` ("Drag handle").
- **PageHeader `back`.** A back button before the title, from an address or a function, named by the new label `back` ("Back"). With `size="lg"` it sits with the actions in a bar over the title, which then takes up to two lines, as in Material's medium app bar.
- **A sticky PageHeader reacts to scrolling.** While the page is under it, it fills with `--mica-surface-container`, as Material's app bars do. **Breaking (look):** `sticky` with `size="lg"` used to keep the whole large title on screen, with no fill of its own; now the title scrolls away and fades into the bar, and the actions sit in that bar over the title.
- **Page transitions.** `pageTransition(kind, change, { item })` in `mica/navigation` changes the page with Material's transitions: `forward` and `backward` (a short slide and a fade, for a list and its item), `next` and `previous` (a full slide between neighbors), `expand` and `collapse` (a card grows into the page and shrinks back). It works with any router or none, puts the focus on the new page's title, and going back restores the scroll and the focus. Mark what changes with `data-mica-page` and the rest stays still. With reduced motion it is a fade; browsers without view transitions change at once. See [moving between pages](docs/patterns.md#moving-between-pages).
- **TextField `quiet` and `grow`.** `quiet` drops the outline until the pointer or the focus is on the field, and takes the size, weight and color of the text around it, for a page's title or an item edited in place. `grow`, with `multiline`, starts at one row and grows with its text, which wraps instead of being cut off. **Fix:** with `highlight` at `size="sm"`, the colored text now matches the typed text's size on touch screens.
- **Row actions that show on hover or focus.** `class="mica-reveal"` on any button, such as a mica `Button`, hides it until the pointer or the focus is in its row, as `reveal` on `DragHandle` and `TimerToggle` already did, and those two now use it. It stays reachable by Tab, stays while a menu it opened is open, and always shows on touch screens. A `ListRow` and a `ColumnRow` no longer need `mica-reveal-scope`; other rows do.
- **Icon `color`** takes a label hue, a state or any CSS color, as other components do. A plain CSS color name that is also a hue (`pink`, `teal`) now gives mica's.
- **Board `cardAttributes`.** Puts a class, `data-*` or handlers of the app's on each card. New type `BoardCardAttributes`.
- **Board columns can grow.** Set the new `--mica-board-column-max-width` and they fill a wide board up to it (`100%` for always). Default `0px`: no change.
- **NavItem `muted`.** Lighter words and a faded icon, for a place kept but not in use now.
- **A Card in a CanvasItem fills the height the item is given.**
- **DurationPicker** takes `inline`, `labelWidth` and `hideLabel`, as Field does. On phones the label goes above.
- **Toasts stack above the TabBar** on their own. A Toaster `offset` for it can go.
- **`parseDuration` reads "1h30"** as an hour and a half, and so does a DurationPicker.
- **CapacityMeter** puts a dot between its amounts ("20 of 30 · 34 planned · 4 over").
- **Fix: WeekdayBars' hidden caption no longer shows in Firefox.** It was drawn over the values.
- **Fix: hidden text in a Panel or docked Sidebar no longer scrolls the page.** Their scrolling bodies are positioned, so text for screen readers low in a long one stays inside. An app that wrapped its content in `position: relative` for this can drop it.
- **Fix: a connector's label shows between close items.** It is drawn over the items it was hidden under; the line stays under them.
- **Fix: CalendarBlock no longer cuts times in narrow columns.** A range with AM or PM that doesn't fit gives way to its start, and a start that doesn't fit to the title.
- **Fix: row types.** TreeRow's props include `dragId`, and `ontoggle` on TreeRow and ColumnRow no longer clashes with the browser's toggle event.

## 0.22.3

mica on phones: pickers, dialogs and sheets stay on the screen, presses land in Material's 48px, and weekday toggles keep their shape. Nothing to change in an app; one that hid key hints or grew small buttons on touch screens itself can drop that.

- **Fix: opening a DateField or a searchable Select no longer moves the page.** On a page that had scrolled, opening either jumped the page to its top, so the field and its list were off the screen.
- **Fix: calendars and lists fit small screens.** A DateField's calendar, and a Select's or Combobox's list, opened off the top of a phone (or of any short window) when neither side of the field had room. Each now stops at the room there is and scrolls.
- **Fix: a ToggleGroup stays in one row.** Weekday toggles wrapped inside their outline on a phone, which broke its shape. A group no longer wraps: labels are cut first, and on phones a group of more than five shares the width and leaves out the check.
- **48px press areas on touch screens.** Small controls (buttons, icon buttons, toggles and segments, switches, sliders, drag handles, chip and panel close buttons, folds, toast actions) now take presses in Material's 48px, up from as little as 16px, and look the same; side by side they grow up and down only. New class `mica-touch-target`, in `base.css`, does it for an app's own small button. A checkbox or radio with text takes the 8px above and below it.
- **No key hints on touch screens.** Menu shortcuts, the command palette's keys and its Run and Close hints, and a NavItem's hint no longer show where there is no keyboard to press them on, as Button and SegmentedControl already did.
- **Fix: dialogs, sheets and the command palette stay above the on-screen keyboard.** On a phone the keyboard covered their lower part, footer buttons included. They now fit the part of the screen that still shows, with the field being typed in scrolled into view. A dialog near the top (`placement="top"`) also no longer runs past the bottom of the screen when it is tall.
- **Fix: a phone on its side keeps controls clear of the notch.** In an app that draws under it (`viewport-fit=cover`), the notch covered a Sheet's close and Save buttons, an overlay Sidebar's icons and the sides of `.mica-frame`.

## 0.22.2

The App frame keeps its page in view in narrow windows and boxes, and the Sidebar is 240px again. A SplitView now docks its panel only when the panel and the content both fit, so an app that opened a detail panel expecting it to dock should check the new `bind:docked`. Apps that want the 360px drawer set `--mica-sidebar-width: 360px`.

- **Sidebar back to 240px.** `--mica-sidebar-width` is 240px again, within the 220 to 360 that Material 3 allows its expanded navigation rail (the 360 navigation drawer took too much of the page). Set it to 360px for the full drawer.
- **Fix: an app frame never squeezes its page away.** In a window or box too narrow for everything, the page came off worst: the sidebar kept its full width and a SplitView docked its SidePanel by the screen's width alone, so the docs' App frame lost its Today panel in Both. A SplitView now docks only when it also has room for the panel and the content side by side (`minWidth` plus `minContent`), and opens the panel as a Sheet otherwise; its new read-only `bind:docked` says which. In `.mica-frame` the sidebar gives way before the pages, which keep at least 20rem. The docs check (`npm run verify`) now also opens the App frame at laptop, wide and phone widths and fails if its page drops out of view.

## 0.22.1

Fixes from first use of 0.22.0: a dark area inside a light page now draws dark, and the colors are a clearer blue on plain gray. Apps that set tokens of their own move them to `:root, [data-theme]`, and apps that pasted a scheme from `./dev.sh theme` print it again.

- **Fix: dark areas inside a light page (and the other way) draw in their own theme again.** Vite 8 builds CSS with Lightning CSS, which turns `light-dark()` into variables for browsers before Chrome 123, and those settled once on `:root`, so a `data-theme="dark"` element inside a light page kept the light colors (the docs site's Both view, a dark frame, a dark sidebar). Dev servers didn't show it. mica now sets its tokens again on every `[data-theme]` element. An app that sets tokens of its own should use the same selector, `:root, [data-theme]`, which `./dev.sh theme` now prints; tokens set on `:root` alone don't reach inside such an area. `npm run verify` now opens the built docs site in Chromium and checks Both, Light and Dark.

- **Clearer blue, untinted grays.** `./dev.sh theme` keeps the seed's own strength for primary and secondary (as Material's Fidelity scheme does) and makes the neutrals plain gray (as its Monochrome scheme does), on Tonal Spot's tones, with a white page in light mode. mica's defaults follow: primary is `#0856cf` (was `#495d92`), the light page `#ffffff` (was `#faf8ff`), containers, outlines, text and the gray scale are plain gray in light and dark, and selected items are a clear light blue (`#dae2ff`). Apps that pasted a scheme from 0.22.0 print it again to get the same.

## 0.22.0

mica now follows Material 3, as Google's own web apps do: color roles from one seed color, Material's type scale on Google Sans Flex (Roboto Flex on phones), its corners, elevation, state layers, focus and motion, Material Symbols icons, and every component moved to Material's component specs. Prop names, exports and classes are unchanged. The older token names keep working through 0.22.x as aliases and are removed in 0.23.0; [migrating to 0.22](docs/migrating-to-0.22.md) has the steps and `scripts/migrate-0.22.mjs` does the renames. The breaking parts are how things look, `--mica-surface` now meaning the page color, and some sizes (56px fields at `md`, the 360px drawer, 80px navigation bar). Fonts grow from Geist's 29 KB to 94 KB on wide screens or 57 KB on phones (Latin, one face per screen).

- **Breaking: Material 3 color roles.** Every color now comes from one Material 3 scheme, made from a seed color by Google's material-color-utilities (the Tonal Spot scheme, Material's default), light and dark. New tokens for each role: `--mica-primary`, `--mica-on-primary`, `--mica-primary-container`, `--mica-secondary-container`, `--mica-tertiary`, `--mica-error`, `--mica-surface` and its containers (`--mica-surface-container-lowest` to `-highest`), `--mica-on-surface`, `--mica-on-surface-variant`, `--mica-outline`, `--mica-outline-variant`, the inverse roles and the rest. mica's own color tokens now point at them: text is on-surface, secondary text (`--mica-text-2` and `--mica-text-3`) is on-surface-variant, lines are outline-variant and outline, the accent is primary, a selected item's fill is secondary-container, hover and press are on-surface at 8% and 12%, the scrim is black at 32%, disabled fades to 38%. The gray scale is the scheme's neutral palette. **Breaking:** `--mica-surface` is now Material's surface, the page, as in Material; cards and fields that used it for a white fill now sit on the page color until their own PRs move them to a container.
- **`./dev.sh theme '#hex'`.** Prints an app's whole color scheme from its seed, as a `:root` block to paste into the app's CSS; `--tokens` rewrites mica's own defaults (seed `#0b57d0`). The color library is a dev dependency only: apps ship no color code.
- **Breaking: Material 3 type.** Google Sans Flex on wide screens and Roboto Flex on phones (below the `sm` breakpoint), the faces Google's web and Android apps use, replace Geist; Google Sans Code replaces Geist Mono. A browser downloads only the face it draws with, so a phone loads Roboto Flex alone. New tokens `--mica-font-web` and `--mica-font-app`; `--mica-font-sans` takes whichever the screen calls for, and setting it keeps one face everywhere. Material 3's type scale, exactly: `--mica-type-display-large` to `--mica-type-label-small` with `--mica-tracking-*` for each. mica's own roles now point at them, so text grows: body and small are body-medium (14/20), body-lg body-large (16/24), label label-large, caption body-small, h1 to h4 headline-medium, headline-small, title-large and title-medium, display display-small, all at regular weight but titles and labels. Font files: 94 KB (Google Sans Flex, Latin) on wide screens or 57 KB (Roboto Flex) on phones, against Geist's 29 KB; Latin Extended loads only for text that needs it. Italic is drawn by the browser, since the slant axis would double Google Sans Flex.
- **Breaking: Material 3 shape, elevation, states, focus and motion.** New tokens straight from Material's: the corner scale `--mica-shape-none` to `--mica-shape-full` (4, 8, 12, 16, 28px and full); elevation levels `--mica-elevation-0` to `-5`; state layer opacities `--mica-state-hover` (8%), `-focus` and `-pressed` (12%), `-dragged` (16%); `--mica-disabled-container-opacity` (12%); easings `--mica-easing-standard` and the rest, and durations `--mica-duration-short1` to `-medium4`. mica's older tokens point at them: radii xs and sm are 4px, md 8px, lg and xl 12px, 2xl 16px, 3xl 28px; the panel radius is 16px; buttons and controls lose their offset shadow (`--mica-shadow-mini` is none), cards take level 1 and floating layers level 2; pressed buttons no longer shrink. Focus is Material's: a 3px ring in secondary, and fields a 2px primary border.
- **Breaking: Material Symbols icons.** Every built-in icon, the extra icons and the canvas tool icons are now Google's Material Symbols (Outlined, weight 400), drawn filled on Material's grid instead of with a 1.5px stroke, under the same names. `Icon` takes `filled` for the filled glyph Material shows on a current or selected item. `addIcons` takes Material paths as `{ outline, filled }`; an app's older stroke paths still draw as before, on the 24px grid. New `iconData` and types `IconData` and `MaterialIcon`; `iconPath(name, filled)` takes the variant.
- **Breaking: label colors are Material custom colors.** Each label hue (red, orange, amber, green, teal, blue, purple, pink) is now a Material 3 custom color harmonized to the seed, so labels sit with the app's own colors: `--mica-label-<hue>` the hue (dots and colored text, 4.5:1 on the page), `-soft` its container, `-text` the hue, `--mica-on-label-<hue>` the glyph on it. Gray uses the neutral roles. ok, warn and info are the green, amber and blue labels. `./dev.sh theme` prints them with the rest.
- **Breaking (look): components follow Material 3's component specs.** No prop, export or class changes; how they look and some sizes do (see [migrating to 0.22](docs/migrating-to-0.22.md)).
  - **Inputs:** Buttons are 40px and fully round in label-large: primary filled, secondary (the default) tonal, ghost a text button, danger in error, with state layers and Material's disabled colors. TextField, Select, Combobox and TagField are Material's outlined field, 56px at `md` (40px at `sm`), body-large text, a 2px primary focus border; Select and Combobox lists are Material menus. Checkbox (18px), RadioGroup, Switch (52 by 32) and Slider follow Material. ToggleGroup and SegmentedControl are Material's segmented button, with a check on the chosen segment. New tokens `--mica-field-height`, `--mica-icon-button` and `--mica-checkbox`.
  - **Lists and patterns:** rows are Material list items, 56px or 72px with a description, titles in body-large and details in body-medium, selected rows in secondary-container. Group and column headers are title-small. Board columns are surface-container-low with outlined cards. DragHandle, TimerToggle and the fold buttons are Material icon buttons. StatusIcon defaults to 20px. New tokens `--mica-list-item` and `--mica-list-item-two-line`; `--mica-tree-indent` is 24px.
  - **Navigation:** Sidebar and NavItem are Material's navigation drawer (360px, 56px items, a full-round secondary-container indicator, the current item bold with a filled icon); NavItem's `icon` snippet now gets `active`. TabBar is Material's navigation bar (80px, its action a FAB). Tabs are Material's primary tabs. New token `--mica-nav-item-height`.
  - **Overlays:** Dialog is surface-container-high with 28px corners and a headline-small title; Menu is surface-container with 4px corners, 48px items and elevation 2; Tooltip is Material's plain tooltip; Popover the rich tooltip; Sheet Material's side sheet; toasts are snackbars; CommandPalette is Material's search view. ConfirmDialog's Cancel is a text button.
  - **Layout and display:** Card takes `variant` (`outlined`, the default, `filled` or `elevated`); Panel and PageHeader titles are title-large (headline-medium at `size="lg"`); Badge is a 24px label chip; LinkChip an assist chip; progress bars are Material's 4px linear progress; prose and headings use the type roles. `--mica-header-height` is 64px, `--mica-chip-sm` and `--mica-chip-md` 20 and 24px.
  - **Date and time:** DateField and TimeField are outlined fields; MonthGrid, DateField's picker and DayStrip use Material's 40px day circles (today ringed in primary, the chosen day filled); TimeGrid and CalendarBlock events sit in label containers with 8px corners. `--mica-time-grid-axis-width` is 56px.
  - **Canvas:** items are elevated cards, frames have 16px corners on surface-container, connectors draw in outline, the minimap is surface-container at elevation 2, the toolbar a floating pill with Material icon buttons, the selection bar a snackbar.
- **Material 3 names, older names deprecated.** mica's older token names (`--mica-text`, `--mica-line`, `--mica-accent`, `--mica-radius-*`, `--mica-type-body` and the rest) still work through 0.22.x as aliases of the Material names and are removed in 0.23.0. `scripts/migrate-0.22.mjs`, shipped in the package, rewrites an app's CSS, Svelte and TypeScript to the new names and lists the uses of `--mica-surface` to check. mica's own components use the Material names. New guide: [migrating to 0.22](docs/migrating-to-0.22.md).

## 0.21.0

Drag and drop for list rows, a tint for canvas cards, a muted Card, and fixes from slate's canvas on 0.20.0. Nothing breaks, so apps on 0.20.0 can move to `#v0.21.0` with no edits. Gzipped, the root `mica` import grows by about 2.1 KB and `mica/canvas` by about 1.6 KB (CSS included, Svelte left out).

- **ListDrag.** Drag list rows to reorder them, or into another group: put ListGroups in a `ListDrag`, give each a `key` and each ListRow or ColumnRow a `dragId`, and `onmove({ id, from, to, index })` says where it went (`index` counts the group's other rows). Mouse, touch (a hold, so a swipe still scrolls) and keyboard: a DragHandle in the row picks it up with Space, the up and down arrows move it on into the next group at an end, Space drops and Escape puts it back. A click that doesn't drag still opens the row; `handle` lets only the DragHandle drag. Escape during a pointer drag cancels it. Drop a row on a group's header, open or folded, to move it into that group: `onmove` then leaves `index` out, so the app puts it where that group keeps new rows. New types `ListMove` and `ListDragLabels`.
- **CanvasItem `tint`.** A label hue, a state or any CSS color, as a frame's `color`: a mica Card in the item takes a soft wash and an edge in it (a selected card keeps its accent), and the minimap draws the item in it. Content of your own can use `--mica-canvas-tint` and `--mica-canvas-tint-soft`.
- **CanvasToolbar fits a phone.** On a canvas under 480px wide its buttons tighten, and under 352px tighten again, and Overview shows as a new `fit` icon (its name stays Overview), so Select, Pan, three tools of the app's and the three zooms fit a 320px phone without scrolling sideways. On such a canvas the CanvasMinimap sits above the toolbar instead of under it. The surface's overlay is now a size container, which makes this work.
- **Toasts clear the CanvasToolbar.** Toasts at the bottom stack above a CanvasToolbar at the foot of the screen instead of covering it. Anything else pinned there, such as an app's tab bar, can ask for the same with the new attachment `keepToastsClear` (`<nav {@attach keepToastsClear}>`); `toastClearance()` gives the room it keeps. The Toaster's `offset` still works and the larger of the two wins.
- **CanvasSelectionBar buttons.** A ghost Button on the bar reads in the bar's own color, with a light hover, instead of the gray that made it look turned off; its focus ring shows on the bar too. Apps no longer need their own class for it.
- **Fitting clears the bars.** A surface with an `overlay` fits (Overview, F, `fitOnMount`) and brings a focused item into view clear of a CanvasSelectionBar at the top, a CanvasToolbar at the bottom and anything taller at an edge, such as a CanvasMinimap, so none of them covers frame headers or cards there. `fitView` takes `padding` as a number or `CanvasInsets` (one per edge), a new type.
- **CanvasToolbar zooms.** When fitting everything lands at a zoom of its own, such as 100%, only Overview shows pressed, not 100% too. It also judges Overview by the surface's own fit, within its `min` and `max` zoom, through a new `fitted()` on `getCanvas()`.
- **Card `muted`.** Fades what's on a card, flat on the page, for done work that stays in view, such as a done task on a canvas; it keeps working, and its ring still shows when selected. New token `--mica-muted-opacity` (0.6).
- **Connectors go round cards.** A connector between two items on `auto` sides that would run straight through items between them, such as cards in one row, or through a frame's header, now bows over or under them (round them, for a column), whichever crosses fewer. Its label moves along the line off any card it would sit on. Set `fromSide` and `toSide` to keep a route of your own. New geometry helpers `bowAround`, `crossings` and `labelAt`.
- **Frame names at a distance.** A frame's header no longer grows at 50%, where it ran under the cards near the frame's top; it keeps its size until the overview, where it grows to stay readable and sits just above the frame, clear of the cards (a lane's hint pill hides there).
- **Lane header lines up.** A lane's name and dot sat about 1px lower (and in) than a frame's beside it, from its thicker dashed line and its hint pill; they line up at every zoom now.
- **ListGroup** `title` is optional: without one the group draws its rows alone, with no header, for a plain list.

## 0.20.0

The rest of the canvas: frames and lanes, a minimap, a tool bar, a selection bar, and new connector styles. All of it is in `mica/canvas`, so the root `mica` import is unchanged in size; `mica/canvas` grows from about 12.2 KB to 20.2 KB gzipped (CSS included). Nothing breaks, so apps on 0.19.3 can move to `#v0.20.0` with no edits.

- **CanvasFrame.** A named, tinted group drawn under the connectors and items: a header with a dot in its `color` (a label hue, a state or any CSS color), its `label` and a count of the items whose middle is inside it (`count` overrides it). Drag it by its header, or select it and use Shift and the arrows, and what sits in it moves along, in one `onmove` with the frame and each item. Its body lets the pointer through, so a drag inside still pans or draws a selection box, which picks a frame only when it takes in all of it. Selected alone it resizes (`resizable`, default true). The arrow keys and connector handles skip frames; Tab reaches them. `children` adds more under its header, and `labels.count` words its count.
- **Lanes.** `lane` draws a frame dashed with a gray wash, and `hint` puts a few words in a pill in its header ("Sets Done"). Any frame's `onadd(ids)` gets the items a move brings into it, after `onmove`, so a lane can set a status; moves inside it, out of it, or of the frame itself don't call it.
- **CanvasMinimap.** In a surface's `overlay`, the whole canvas in small: frames in their colors, items in gray and the view as an outline. Click or drag in it to move the view. Bottom left by default; a pointer aid, hidden from screen readers.
- **CanvasToolbar.** In a surface's `overlay`, at its bottom middle: tools as icon buttons, one pressed at a time (`tools`, `bind:tool`, `ontool`; default Select and Pan, which map to the surface's `ground`), then zoom buttons (`zooms`; default Overview, 50% and 100%), pressed while the canvas is at their zoom. Built on Bits UI's Toolbar, so the arrows move between its buttons.
- **CanvasSelectionBar.** In a surface's `overlay`, at its top middle: while something is selected, what it is, the keys that act on it (`hints`; default Enter opens it, and L draws a link with `onconnect`), and the app's own buttons from `children`. A status region, so screen readers hear the selection change; hints hide on touch screens.
- **CanvasConnector.** `weight="heavy"` draws a thicker line and larger arrows; `color` (a label hue, a state or any CSS color) colors the line, arrows and label; `interactive={false}` draws it only, even with an `id`, so it can't be selected or deleted.
- **CanvasItem.** `connectable` (default true) hides its connector handles and turns off L.
- **Icons.** `canvasIcons` (cursor, pan, frame), added to mica's icons when `mica/canvas` loads.
- **Context and geometry.** `getCanvas()` adds `frames`, `registerFrame` and `within(id)`; geometry adds `contains` and `holds`. Types `CanvasFrameEntry`, `CanvasFrameLabels`, `CanvasZoom`, `CanvasToolbarLabels`, `CanvasKeyHint` and `CanvasSelectionBarLabels`.
- **Tokens.** `--mica-canvas-minimap-width` and `--mica-canvas-minimap-height`.
- The docs site has CanvasFrame, CanvasMinimap, CanvasToolbar and CanvasSelectionBar pages, with keyboard and touch tables.

## 0.19.3

Fixes from slate's canvas and week view: the canvas no longer jumps when an item is pressed, and narrow or running calendar blocks keep their times. Nothing breaks, so apps on 0.19.2 can move to `#v0.19.3` with no edits.

- **Canvas view stays put on a press.** Pressing an item that reached past the view's edge, such as one just resized near the right edge, moved the whole view to show all of it (about 175px). Only keyboard focus brings an item into view now; one pressed with a mouse or finger is already under the pointer.
- **CalendarBlock in narrow columns** keeps a time: under 100px wide, as when a planned block and its tracked time sit side by side in a week, a block with room for two lines writes the start ("10:00 AM") under the title instead of dropping every time. A one-line block, or one under 56px, keeps only its title.
- **CalendarBlock `running`.** For a timer still going: it writes "8:07 PM – now" (`labels.running` for another language) and leaves `end` out. On one line the title gives way to keep it, as it does for a start; before, a `time` of "8:07 PM – now" was hidden whenever both didn't fit, leaving only the title. New type `CalendarBlockLabels`.

## 0.19.2

Calendar fixes: a month calendar with chips, times on short blocks, and titles that fit narrow columns. Nothing breaks, so apps on 0.19.1 can move to `#v0.19.2` with no edits.

- **MonthGrid chips.** New `items: (date) => T[]` (`T extends MonthGridItem`: `id`, `title`, `color?`) turns days into boxes with their things as chips. `maxItems` (default 3) caps a day, ending it in "+2" (`labels.more`); `onopen(item, date)` makes chips buttons, `onmore(date)` handles "+2" (default `onselect`), and the `chip` snippet draws a chip's inside. A press anywhere in a box picks the day, only the focused day's chips are in the tab order, and on a phone chips become thin bars. `day` is now optional. Without `items` nothing changes.
- **CalendarBlock on one line** (short TimeGrid blocks) keeps the start time ("9:00 AM") right after the title in smaller type, and the title gives way with an ellipsis; before, the time was dropped whenever both didn't fit whole. The start leaves the line under 100px wide, and screen readers still read the whole range. A `time` of its own keeps the old rule.
- **CalendarBlock in narrow columns** keeps its title on one line with an ellipsis instead of wrapping and getting cut, and shows the whole title on hover.
- **Token.** `--mica-font-size-2xs` (11px), for small secondary text beside other text.

## 0.19.1

Connectors for the canvas: curves between items, which people can select, delete and draw out of an item. All of it is in `mica/canvas`, so the root `mica` import is unchanged in size; `mica/canvas` grows from about 8.9 KB to 12.7 KB gzipped. Nothing breaks, so apps on 0.19.0 can move to `#v0.19.1` with no edits.

- **CanvasConnector.** Joins `from` and `to`, each an item's id or a point in canvas units, with a curve that leaves and arrives square to the sides the two face each other on, picked again as items move, or to `fromSide` and `toSide`. `start` and `end` are "none" or "arrow" (an arrow at the end by default), and `line` is "solid", "dashed" or "dotted"; lines and arrows keep their size on screen at any zoom. `label` puts words in a pill at its middle, hidden in the overview. It follows items live while they move or resize, draws under the items whatever their order, and only when on screen.
- **Selecting and deleting.** A connector with an `id` is a button: click its line or label, Shift-click to add, or Tab to it and press Space; Enter or a double click calls `onopen`. Its id joins the surface's `selected` beside the items'. CanvasSurface's new `ondelete(ids)` gets the selection on Delete or Backspace, then clears it.
- **Drawing new ones.** CanvasSurface's new `onconnect(link)` makes items draw connectors out: an item hovered or selected alone shows a handle on each side to drag to another item or onto the ground, with a dashed preview and the item it would join ringed. From the keyboard, L on an item starts one, the arrows pick another, Enter connects and Esc cancels. `link` says `from`, `to` (undefined on the ground), `at`, `fromSide` and `toSide`; the app makes the connector.
- **Geometry.** `anchorOf`, `facingSides`, `nearestSide`, `curveBetween`, `pointOnCurve`, `curvePath` and `arrowAt`, with types `CanvasSide`, `CanvasCurve`, `CanvasEnd`, `CanvasLink` and `CanvasLinking`.
- **Tokens.** `--mica-canvas-line` and `--mica-canvas-line-width`.
- The docs site has a CanvasConnector page, and CanvasSurface's keys gain Delete.

## 0.19.0

A canvas: a plane of items to pan, zoom, select, move and resize, the base for a canvas view in apps (frames, connectors and a minimap follow in 0.20.0). It is opt-in, imported from `mica/canvas`, and the root `mica` import leaves it out, so apps without a canvas carry none of its code; the root entry's size is unchanged. Nothing else changes, so apps on 0.18.1 can move to `#v0.19.0` with no edits.

- **mica/canvas.** A new entry point of its own, outside the root import. It also exports the plain geometry the pieces use: `toCanvas`, `toScreen`, `zoomAt`, `viewRect`, `boundsOf`, `intersects`, `fitView`, `snapTo`, `detailAt` and `nearestIn`, with types `CanvasPoint`, `CanvasRect` and `CanvasView`.
- **CanvasSurface.** Pans by dragging the ground, the middle button, the wheel or a two-finger scroll, one finger on touch, and the arrow keys; zooms by pinch, Ctrl or ⌘ and the wheel, two fingers, and `+`, `−` and `0`; fits with `F` or `fit()`. `bind:x`, `bind:y` and `bind:scale` hold the view, between `min` and `max`. Methods `fit`, `zoomTo`, `panTo`, `reveal` and `toCanvas`. A dotted ground every `grid` units thins out as you zoom out. An `overlay` snippet holds what stays put on screen, such as zoom buttons. `getCanvas()` shares the view, the items and the selection with pieces inside it.
- **CanvasItem.** An item placed by `x`, `y`, `width` and an optional `height` (fits its content without one), named by `label`. Only items on screen draw their content. Click selects, Shift-click adds, a Shift-drag box on the ground selects what it touches (a plain drag with `ground="select"`), Space toggles, Ctrl or ⌘ A selects all and Esc clears; `bind:selected` on the surface. Arrows go to the nearest item; Enter or a double click calls `onopen`.
- **Moving.** With `onmove(moves)` on the surface, drag an item (a long press first on touch) or use Shift and the arrows; the selection moves with it and the grabbed item snaps to the grid (Alt or `snap={false}` places freely). The app gets one call per drag or per run of key presses, so one undo step; Esc puts things back. `ondropat(point, event)` and `canDrop` take drops from outside the canvas.
- **Resizing.** A `resizable` item selected alone shows eight handles; drag one, or Alt, Shift and the arrows. `onresize(id, rect)` on the surface gets the new box once, kept to `minWidth` and `minHeight`.
- **Detail levels.** Content reads `detail` ("full", then "compact" below 75%, then "overview" below 40%; `levels` moves the thresholds) and items carry `data-detail`. Text with the class `mica-canvas-readable` grows as the canvas zooms out so titles stay legible.
- **Tokens.** `--mica-canvas-ground`, `--mica-canvas-dot`, `--mica-canvas-dot-size`, `--mica-canvas-lift` (the shadow under moving items), `--mica-canvas-handle` and `--mica-canvas-readable`.
- The docs site has a Canvas group with CanvasSurface, CanvasItem and Detail levels pages, and component pages gain a Pointer and touch table.

## 0.18.1

Fixes from slate moving its calendar to 0.18.0: short blocks keep their title, a keyboard move is one change, phone pages lose their stray edge and fade above the tab bar, inline labels stay on the first row, and a new calendar-week icon. Nothing breaks, so apps on 0.18.0 can move to `#v0.18.1` with no edits. One behavior to know: a TimeGrid keyboard move now calls `onmove` or `onresize` once, when Shift is let go, instead of on every arrow press.

- **Short CalendarBlocks keep their title.** On one line (`short`, or a block under 38px tall in a size container, such as a 30 to 45 minute item in a TimeGrid's week view), the title comes first and the time sits beside it only when both fit whole. Before, both were cut ("Dentist… 1:00 –…"). The time stays in the markup for screen readers.
- **One keyboard move, one change.** In a TimeGrid, holding Shift and pressing the arrows (or Alt, Shift and Up or Down) moves a preview, like a drag, and calls `onmove` or `onresize` once when Shift (or Alt) is let go or focus leaves the item. Escape drops the move. An app that saves and offers Undo on each call now gets one Undo per move. The default keyboard help text says to let go to place it.
- **Phone frame.** Below the `sm` breakpoint, Panels in `.mica-frame` have no edge at all, instead of a clear one a pixel wide that showed as a faint strip round the page. With a `TabBar` in the frame, the page's body fades out over its last 24px above the bar instead of being cut at it. New token `--mica-frame-fade` (24px): give whatever scrolls in the page that much bottom padding so its last row scrolls clear of the fade.
- **Inline labels on the first row.** An inline `Field`'s label sits on the middle of the first row of its controls, so it stays beside the first control when they wrap (a date and a time in a narrow panel). Single-row fields look as before; a short control with no text, such as a Slider, gets a row as tall as an md control.
- **calendar-week icon.** A new built-in icon for a calendar view: the calendar with its body split into day columns, for a Calendar page beside an Upcoming page that uses `calendar`.
- The patterns page's Calendars section adds "One move, one undo", and the Theming page explains the phone fade.

## 0.18.0

Calendar pieces for every app: a `TimeGrid` of days on an hour axis that moves, resizes and takes drops, a `CalendarBlock` for each span of time, DayStrip days that take drops, a waiting status, and a TimeField that writes 9:15 AM. Everything new is opt-in. One type change can need an edit: `ItemStatus` has a seventh state, so a `Record<ItemStatus, …>` in an app needs a `waiting` entry; nothing else changes for apps on 0.17.1.

- **TimeGrid.** New in `mica/datetime`: days as columns (`dates`, so one component is a day, 3-day or week view) on an hour axis (`startHour`, `endHour`), with a line at now in today's column. `items` with `id`, `place` (each item's `TimeGridSlot`: `date`, `start` "HH:MM", `minutes`) and `title`. Timed items are blocks as tall as their length, side by side where they overlap; items with no `start` sit in an all-day lane. It scrolls inside the height the app gives it, to `scrollTo` or an hour before now. `onopen` and `selected` open and mark items; the `block` snippet draws your own block and `dayHeader` your own header.
- **Moving and resizing.** With `onmove(item, { date, start })`, drag a block to another time or day (a hold first on touch screens), or use Shift and the arrows; with `onresize(item, minutes)`, drag its bottom edge, or Alt, Shift and Up or Down. Both snap to `step` (15 minutes) and only call back: the app moves the item.
- **Drops onto the grid.** `ondropslot(slot, event)` and `canDrop(event)` make the grid a target for the browser's own drag and drop, so items dragged from a list or inbox can be scheduled at a time, or in the all-day lane for a day alone.
- **layoutTimeBlocks.** The side-by-side layout TimeGrid uses, exported for agendas and custom views: each item's lane as `{ column, columns }`. Types `MinuteSpan` and `BlockLane`.
- **CalendarBlock.** New in `mica/datetime`: a span of time as a block, with its title and times ("10:00 – 11:30 AM", or `time` text of your own), a `color` fill and bar, an `outline` variant for tracked or tentative time, `short`, `overdue`, `selected` and an `icon` snippet. In a short or narrow size container, as in a TimeGrid, it goes to one line or to its title alone by itself.
- **Tokens.** `--mica-time-grid-hour` (48px), `--mica-time-grid-axis-width` (48px) and `--mica-time-grid-now` (the now line and today's header, the danger red).
- **DayStrip drops.** `ondropday(date, event)` and `canDrop(event)` make a DayStrip's days drop targets, ringing the day under the drag, so an item dragged onto a day can be planned for it. Days that can't be chosen take no drops; pass `max=""` for a strip that plans ahead.
- **Waiting status.** `ItemStatus` gains `waiting` ("Waiting" in `statusNames`), for an item set aside until a date or an answer. `StatusIcon` draws it as clock hands in the ring; a `priority` tints the ring, as for todo, and the hands keep the status gray. A `Record<ItemStatus, …>` in an app needs a `waiting` entry to keep type-checking.
- **TimeField.** A 12-hour `TimeField` writes 9:15 AM instead of 09:15 AM, matching rows and labels; a 24-hour one keeps 09:15. An empty field shows only `--:--` until someone is in it, without a stray AM, and its root carries `data-empty`.
- The interaction patterns have a Calendars section, and the docs site has CalendarBlock and TimeGrid pages under Date and time.

## 0.17.1

Follow-ups to the 0.17.0 frame look, from slate and kite moving to it: large titles line up with the rows, status rings keep their color and show priority clearly, a scrolling sidebar fades above its footer, and the frame gets layouts for a side panel and for a phone's tab bar. Nothing breaks, so apps on 0.17.0 can move to `#v0.17.1` with no edits, and an app's own rule that set a large title 16px from the edge can go.

- **Large titles line up with rows.** `PageHeader size="lg"` sits its title, description and `below` row 16px in, the same as a `ListRow`, instead of 24px. The top padding stays 24px.
- **In-progress fill keeps its color.** A `StatusIcon` with a `priority` tints only its ring; an in-progress fill stays orange and an in-review fill blue at every priority. Before, the fill turned gray for medium, low and no priority.
- **Clearer priority rings.** Medium, low and no priority are three clearly different grays: medium as dark as text (`--mica-text`), low a mid gray (`--mica-gray-11`) and none the lightest (`--mica-gray-9`, new token `--mica-priority-none`). Each is 1.8:1 or more from the next and 3:1 or more on the page, in light and dark. `--mica-priority-low` no longer sets the no-priority ring.
- **Sidebar fade.** When a `Sidebar`'s sections scroll, the last ones fade out over 24px above the footer instead of being cut at its line. With nothing to scroll the fade covers only padding.
- **Side panel on the frame.** A `SplitView` set straight in `.mica-frame` docks its `SidePanel` as a Panel of its own: rounded and edged like the page, with the frame gap between them and the drag handle in that gap. Below `dockFrom` it is a Sheet as before.
- **Tab bar on the frame.** A `TabBar` set straight in `.mica-frame`, after the pages, makes the frame stack the pages over it, and the bar sits on the frame in the layout instead of floating over the last rows, clear of the phone's home indicator. Render it only on phones.
- The Theming page's App frame section shows the side panel and tab bar layouts, and the App frame demo opens a task's detail beside the page and shows the TabBar at phone width.

## 0.17.0

A new look for apps with a sidebar: the sidebar sits on a frame and each page is a rounded panel inset on it, with large page titles, two-line rows and status rings tinted by priority. All of it is opt-in, so nothing changes until an app adds `.mica-frame`, `size="lg"` or `priority`, and apps on 0.16.4 can move to `#v0.17.0` with no edits. One thing looks different without opting in: a `ListRow` with a `description` lines its leading icon up with the first line.

- **App frame tokens.** New tokens for an app laid out as inset panels on a ground: `--mica-frame` (the ground), `--mica-panel` and `--mica-panel-line` (a panel's fill and edge), `--mica-panel-radius` (a Panel's corners, 12px as now), `--mica-frame-gap` (8px around and between panels), and `--mica-sidebar-bg` and `--mica-sidebar-line` (a Sidebar's fill and edge). They default to today's values, so nothing looks different yet.
- `Sidebar` takes its fill and right edge from `--mica-sidebar-bg` and `--mica-sidebar-line`, and `Panel` its fill, edge and corners from `--mica-panel`, `--mica-panel-line` and `--mica-panel-radius`. Set them on any wrapper to restyle the sidebars and panels inside it.
- **App frame.** `base.css` has a new class, `.mica-frame`, for the element that holds an app's `Sidebar` and its pages. It fills the screen with `--mica-frame`, sets each page in as a `Panel` with 8px around and between them, and rounds them to 16px. The Sidebar drops its fill and edge and sits on the frame (an overlay Sidebar keeps its own). Below the `sm` breakpoint the panels go edge to edge. Nothing changes until you add the class.
- **Large page titles.** `PageHeader` takes `size="lg"`: a 28px title (the `h1` type role) with the description on its own line under it, no line or fill, and a breadcrumb on its own line above. For a page set in a Panel, such as a day page in an app frame. `md`, the slim bar, stays the default.
- **Two-line rows.** A `ListRow` with a `description` lines its leading icon or checkbox up with the first line instead of the middle of both, so a status ring sits beside the title with the date, time and labels under it.
- **Priority rings.** `StatusIcon` takes `priority`: the ring, and an in-progress fill, take the item's priority color (urgent red, high orange, medium dark gray, low and none light gray), so one icon shows both. Done and canceled keep their colors. Four new tokens set the colors: `--mica-priority-urgent`, `--mica-priority-high`, `--mica-priority-medium` and `--mica-priority-low`. Without `priority` the icon looks as before.
- The Theming page has an App frame section, with how to keep the frame dark in light mode, and the docs site has an App frame demo under Layout.

## 0.16.4

Fixes from slate's visual review, for every app: a line under the sidebar header, empty rings that no longer look like spinners, parent lines that end in an ellipsis, palette rows that keep their key, and centered subhead actions and inline field labels. Nothing breaks, so apps on 0.16.3 can move to `#v0.16.4` with no edits.

- **Sidebar header line.** `Sidebar`'s header now has a line under it, like the footer's above it, so the sections scroll up to an edge instead of slipping under the top controls.
- **Empty rings.** A `ProgressRing` at 0 draws only its gray track. Before, the done arc's round cap drew a dot at the top, so an empty ring looked like a loading spinner.
- **Parent line ellipsis.** A `ParentLine` never grows past what holds it, so a long title ends in an ellipsis instead of being cut mid-letter, for example in a `ListRow` or `ColumnRow` description. `maxWidth` still caps it; it is now set as a local `--max-width` property instead of an inline `max-width`.
- **Palette details stay whole.** In `CommandPalette`, a row's `detail` (such as a task's key) keeps its width, up to half the row, and the label ends in an ellipsis first. On a phone the key was squeezed to "WR…".
- **Subhead actions centered.** `Subhead`'s actions are centered on the row, so text beside a button lines up with it.
- **Inline field labels centered.** An inline `Field` without `labelWidth` now centers its label on the control, with the same gaps as one with `labelWidth` (12px between label and control, up from 6px).

## 0.16.3

Fixes from slate's UI audit, for every app: shortcuts drawn as key caps, side columns that end in an ellipsis and can fit their content, board columns that shrink, a second action on calendar days, and a pattern for dialogs that save as you go. Nothing breaks, so apps on 0.16.2 can move to `#v0.16.3` with no edits.

- **Shortcuts as key caps.** `Button`'s `shortcut` and a `SegmentedControl` option's `hint` are now drawn as `Kbd` key caps, like `NavItem`'s, and hidden on touch screens (`hover: none`), where nobody has the keys. `shortcut` also takes an array, one cap each: `["⌘", "↵"]`. Both stay display only and out of the accessible name.
- **Ellipsis in side columns.** A `ColumnRow` cell other than the main one now ends text too long for its column in an ellipsis instead of cutting it mid-letter. Side cells are one line of inline content now, so several elements in one cell sit a space apart rather than in a flex row with a gap.
- **Content-sized columns.** A `ListColumns` column can take `width: "content"`: it is as wide as its widest cell or header, measured as rows and their text change, and `maxWidth` caps it. Labels, projects and other cells that vary no longer need a guessed fixed width.
- **Board columns shrink.** `Board` columns now shrink to fit narrow screens, down to the new token `--mica-board-column-min-width` (200px), before the board scrolls sideways. `--mica-board-column-width` is still their width when there is room.
- **A second action on a day.** `MonthGrid` takes `onalternate(date)`, run on Alt-click, Alt+Enter and a long press on a touch screen, for something like skipping a day. `alternateLabel` names it for screen readers and the tooltip. With either `onselect` or `onalternate`, days are buttons.
- The interaction patterns say when a dialog should save each change as it happens and close with one Done button, and the Dialog demo shows one.

## 0.16.2

Thin gray scrollbars everywhere, and nav items that hold nested items and fold. Nothing breaks, so apps on 0.16.1 can move to `#v0.16.2` with no edits.

- **Scrollbars.** `base.css` now draws every scrollbar thin, in mica's gray, on a clear track, with a thumb that darkens while the pointer is over what scrolls, in light and dark. Four new tokens set it: `--mica-scrollbar-width` (`thin`, `auto` or `none`), `--mica-scrollbar-thumb`, `--mica-scrollbar-thumb-hover` and `--mica-scrollbar-track`, on `:root` or on any element for the bars inside it. Chrome, Edge and Firefox draw it; Safari keeps its own bars where it doesn't support these properties. Tabs still hides its bar.
- **Nested nav items.** A `NavItem` can hold nested `NavItem`s as its children, shown indented under it, with a fold arrow on the row's right. The arrow is its own button (`aria-expanded`, `aria-controls`, Enter and Space), so clicking the item's name still opens its page. `open` is bindable, and `ontoggle(open)` lets an app keep the folded state itself; `toggleLabel` names the arrow (default "Items in" and the label). New part classes `mica-nav-item-row`, `mica-nav-item-fold` and `mica-nav-item-children`. A `NavItem` without children renders as before.
- The Theming page has a Scrollbars section with the four tokens and how to recolor, widen or hide a bar. The interaction patterns say when to nest nav items, and the Sidebar demo shows it.

## 0.16.1

A new component, `LinkChip`, for links people keep, such as pinned links at the top of a page. Nothing breaks, so apps on 0.16.0 can move to `#v0.16.1` with no edits.

- New `LinkChip` in `mica/display`: a link as a chip, with the site's icon (`iconSrc`, falling back to `fallbackIcon`), a name (`label`) and the domain or a `site` name, muted. It opens in a new tab with `rel="noopener noreferrer"` (`newTab={false}` stays in the tab), renders inert for any scheme but http(s), mailto, tel and relative links, and takes an `onremove` x, an `sm` size and `labels`. Chips wrap in any flex row with a gap. Attributes and `ref` go to its link, `class` to its outer element. Type `LinkChipLabels`.
- The guidelines say when to use a `LinkChip`: links people keep, in a wrapping row at the top of their page.

## 0.16.0

Every component can now be changed from your app without copying it. Nothing changes in how components look or behave, but three things can need edits in apps; [docs/migrating-to-0.16.md](docs/migrating-to-0.16.md) lists them.

- **Your CSS wins.** All of mica's CSS (tokens, base.css, prose.css, `.mica-visually-hidden` and every component) now sits in `@layer mica`. CSS outside a layer beats CSS inside one whatever its selector, so your classes and tokens take over wherever your stylesheet loads. If your app puts its CSS in layers too, declare mica's first: `@layer mica, app;`.
- **Breaking for global element rules.** For the same reason, a global rule in your app on a bare element, such as a `button { background: none }` reset, now beats mica's components too. Put such rules in a layer declared before mica's (`@layer reset, mica;`) or scope them.
- **Attributes pass through.** Every component puts your attributes (`id`, `data-*`, `aria-*`, handlers…) on its root, or a field's on its native input. Handlers and `aria-describedby`/`aria-labelledby` add to the component's own. Card and the list rows drop their own `id`, `style` and `data-*` props, which now arrive as plain attributes; Field in `group` mode puts its `id` on the group.
- **`class` and `ref` everywhere.** Every component takes `class` as a string, array or object, and binds `ref` to the element its attributes land on. Menu, CommandPalette, Toaster and Highlight take `class` for the first time.
- **Breaking for inner class names.** Every inner part is now `mica-<component>-<part>` (Button's `.icon` is `.mica-button-icon`), a public name you can style. The old short names are gone. Highlight's marks are `.mica-highlight-mark`, under a new `display: contents` root `.mica-highlight`.
- Tests check that every component passes attributes, takes `class` arrays and objects, binds `ref`, and has all its compiled CSS in `@layer mica`.

## 0.15.2

Housekeeping. Nothing changes in tokens, components or their look, so apps on 0.15.1 can move to `#v0.15.2` with no edits.

- The install line in the README and the versioning page named `#v0.15.0`; they now name the current release, and a test fails when they fall behind `package.json`.

## 0.15.1

Housekeeping. Nothing changes in tokens, components or their look, so apps on 0.15.0 can move to `#v0.15.1` with no edits.

- The package description now reads: "A quiet, dense design system for Svelte 5: design tokens, guidelines and 70+ accessible components on Bits UI."

## 0.15.0

Pieces for apps where people make their own groups, such as spaces, workspaces or lists: a `Switcher` at the top of the sidebar to pick one, a `ConfirmDialog` for deletes that can't be undone, dialogs that submit on Enter, a `mono` text field for short keys, and patterns for forms and for creating, renaming and deleting groups. Nothing breaks. From this release on, releases tag themselves.

- **Releases.** Merging a pull request that changes the version in `package.json` tags that commit and makes a GitHub release from its CHANGELOG section ([versioning](docs/versioning.md#how-releases-are-cut)). Every pull request runs `./dev.sh verify` on GitHub as the CI check.
- IconChip has an `xs` size, 20px (`--mica-tile-xs`), for a tile in a menu or nav row.
- Menu items take a `chip`: a small tile (IconChip `xs`) in front of the label, with an icon, a few letters or the label's first letter. New type `MenuChip`.
- New `Switcher` in `mica/navigation`: the button at the top of a Sidebar that picks the workspace, account or team the app shows. It shows the current item's tile and name and opens a menu of every item as a radio, with a heading, separators and a muted `hint` such as a short key. Types `SwitcherItem` and `SwitcherSeparator`.
- Switcher takes `actions`, commands below the items such as "New workspace" and "Manage workspaces", and says "None yet" (`labels.empty`) when no item is current. With no items its menu holds only the actions. Types `SwitcherAction` and `SwitcherLabels`.
- Switcher `variant="title"`: as wide as its text, in heading type, for an app or page header, such as on a phone where the sidebar is hidden.
- Patterns and guidelines say when to use a Switcher: workspaces, accounts or spaces that each have their own places, with manage actions below and an empty label.
- Dialog takes `onsubmit`: its body and footer become one form, so Enter in a field submits it and a `type="submit"` button does too. mica stops the page from reloading and calls `onsubmit`; the browser's `required` checks run first.
- TextField `mono`: the typed text is in Geist Mono, for ids, keys, codes and short prefixes.
- New `ConfirmDialog` in `mica/overlays`: the alert dialog from the confirmation pattern, ready made. The title names the thing, one line says what is lost, Cancel has focus and a `danger` button repeats the verb. When `onconfirm` returns a promise it shows `loading` and closes once it resolves, or stays open if it fails. `disabled` blocks confirming, for example until a name is typed. Type `ConfirmDialogLabels`.
- Patterns: forms (Enter submits, when errors show, saving) and groups people make (pick, create with a key, rename, delete, manage, none yet). Confirmations now point to `ConfirmDialog`.

## 0.14.0

The first public release. mica is now meant for anyone building a Svelte 5 app: it has a licence, a README and docs written for people new to it, a contributing guide and a versioning policy. It still ships as source and installs from a GitHub tag, `npm install github:Nikhil-Paleti/mica#v0.14.0`; it is not on npm. The licence is MIT.

- **Breaking.** Every name deprecated in 0.13 is removed: the old props, types, exports and icon setup, the short root classes beside `mica-<name>`, the four short class aliases, `.mica-drag-scope`, the `--column-gap` and `--list-sticky-top` variables and the `--mica-shadow-sm`, `--mica-shadow` and `--mica-shadow-lg` tokens. Upgrade to 0.13 first and move to the new names with [docs/migrating-to-0.13.md](docs/migrating-to-0.13.md), then bump to 0.14 with [docs/migrating-to-0.14.md](docs/migrating-to-0.14.md), which lists every removed name and what to use instead. Nothing else changes look or behaviour.
- **Breaking.** The activity and hobby icons are no longer built in; add them with `addIcons(extraIcons)` from `mica/icons/extra`.
- **Licence.** `LICENSE` (MIT) and `THIRD_PARTY_NOTICES.md` for the Geist fonts (SIL Open Font License 1.1) and the runtime dependencies. `package.json` has the licence, description, keywords, repository, homepage and issues link; the package is still named `mica` and stays private, so it can't be published by mistake.
- **README.** Rewritten for someone new: what mica is, how to install it from a tag, the CSS to import, a first component, the twelve groups and their imports, labels and locale, theming and the docs site.
- **Contributing.** `CONTRIBUTING.md` with every `./dev.sh` command, setup on macOS, Linux and WSL, where things live and what a pull request needs, plus issue templates for bugs and ideas and a pull request template.
- **Docs site.** Shows the version, links to GitHub, has a component search in the sidebar, an install snippet on the home page and copy buttons on every usage snippet.
- **Versioning.** [docs/versioning.md](docs/versioning.md) is the policy from now on: semver, breaking changes only in a minor while mica is 0.x and always with a migration guide, deprecations that live exactly one minor, pin a tag and never a branch, and releases cut by the maintainer with a tag.
- Labels on Select, Combobox, DateField, TimeField and SegmentedControl stay hidden by default; showing them by default is left for a later release.

## 0.13.0

A cleanup before the public release: one name for each idea, every word translatable, sizes on tokens, and accessibility and server rendering checked by tests. Nothing breaks: every renamed prop, type, class, CSS variable, token and export still works as a deprecated alias until 0.14. Every rename, deprecation, visual and behaviour change is listed by group in [docs/migrating-to-0.13.md](docs/migrating-to-0.13.md).

- **Names.** One `Option<T>` type for Select, Combobox, RadioGroup, SegmentedControl, ToggleGroup, Tabs and TabBar (`SelectOption`, `Segment`, `RadioOption` and `ToggleItem` are aliases). One set of meter names, `value`, `planned`, `max` and `limit` (ProgressCount `done`/`total`, EstimateBar `estimate` and BarList `budget` are aliases). Accordion items take `label`, fields take `hideLabel`, Menu items take `keys`, patterns types are `ItemStatus` and `ItemPriority`, and the older shadow tokens point at `--mica-shadow-mini` and `--mica-shadow-popover`.
- **Classes.** Every component has a public `mica-<name>` root class; the old bare classes stay beside it until 0.14. `.mica-reveal-scope` reveals both DragHandle and TimerToggle; list CSS variables are `--mica-column-gap` and `--mica-list-sticky-top`.
- **Labels and locale.** Every built-in English word can be replaced through a `labels` prop, merged over English, and numbers, dates and plurals follow `locale`. Older one-off word props (`emptyText`, `closeLabel`, `dismissLabel` and others) are aliases. New helpers in `mica/utils`: `withLabels`, `plural` and cached Intl formatters.
- **Calendars.** YearGrid, HistoryStrip and MonthGrid take a day level (0 to 1, `"rest"` or `null`) and `describeDay`; the old habit words and `describe` still work. `weekStart` takes any day.
- **Sizes and look.** Row heights, chips, checks, tiles, popovers and more come from tokens (`--mica-row-sm` and about twenty others). Visible changes: list rows are 40px at `md` and 32px at `sm` (were 38px and 40px), chevrons and checks are drawn with `Icon` at 1.5px, RadioGroup's label uses the field label style, SlotMeter's overflow uses danger, BarList and ProgressBar share one meter track, IconChip `lg` draws a 24px icon.
- **Overlays.** `bind:open` and `onopenchange` on every overlay-like control; an open Menu lets Cmd, Ctrl and Alt chords through to the app. Dialog and Sheet share one modal core.
- **Accessibility.** Keyboard dragging on Board cards, one nav landmark in Sidebar with a focus trap as an overlay, hidden data tables behind Sparkbars and WeekdayBars, Kbd and ProgressRing names, RadioGroup ids that survive any value, and `selected` rows no longer claim `aria-current`. Script motion follows reduced motion (`reducedMotion`, `motionDuration`, `motionSafe`).
- **Server rendering.** Every component renders with `svelte/server`, checked by a test; CommandPalette reads the platform after mount.
- **Icons.** Activity and hobby icons moved to `mica/icons/extra` (add them with `addIcons(extraIcons)`); they stay built in until 0.14.
- **Housekeeping.** `step`, `edge`, `typeahead` and TimerBar's `formatClock` are deprecated, app-specific examples are gone from docs and tests, and every exported component has its own test and a demo that draws it.

## 0.12.0

The components are grouped into twelve folders, each importable on its own, and the gallery is now a docs site grouped the same way, with usage and props for every component. Nothing an app imports from `mica` changes: every name is still there.

- Twelve groups in `src/`: foundations, inputs, datetime, overlays, layout, navigation, lists, display, feedback, charts, icons and patterns, plus `utils` for shared helpers. `src/lib/` is gone.
- Each group is its own entry point: `import { Button, Select } from "mica/inputs"`. `import { … } from "mica"` still exports exactly the same names. A test keeps the root and the groups in step.
- The docs site (`./dev.sh`, http://localhost:5173): a home page with the groups, a page per group with its components live in light and dark, and a page per component with a usage snippet and a props table. The props are read from each component's own `Props` type, JSDoc and defaults, so they follow the code. A test fails if an exported component has no demo.
- `./dev.sh` works from WSL on Windows: every file checks out with LF line endings, the dev server polls for changes when the repo is on a Windows drive, and `MICA_HOST` picks the address the port is published on (still `127.0.0.1` by default).
- The README lists the groups, their imports and their main exports.

## 0.11.0

What kite's interest feed asked for, made general: a time that says how long ago, placeholder rows while a list loads, a picture at a fixed shape, a field that holds several values as tags, a pill for new items and four icons. The faintest text gray now reads at 4.5:1. Nothing is removed or renamed.

- `--mica-text-3`, the faintest text gray (dates, ids, hints), is darker: 5.0:1 on the light page and 5.3:1 on the dark one, from 2.9:1 and 4.1:1. It stays see-through so it reads on tinted washes. A test now keeps all three text grays at 4.5:1 or more on the page, surfaces and the muted fill in both themes. This is the one change apps see without using anything new.
- New `RelativeTime`: when something happened, said short ("now", "5m ago", "3h ago", "2d ago", "in 2h"), in a `<time>` with the full date and time in a tooltip and for screen readers. Past a week it shows the date. Every one on a page shares one clock; pass `now` to count from another time. `formatRelative`, `formatInstant` and `toInstant` are exported.
- New `SkeletonRows` and `Skeleton`: placeholders in the shape of `ListRow`s that will arrive (an icon or media in front, a description, an end), said once as "Loading" to screen readers, with a pulse that stops under reduced motion. `Skeleton` is the single piece for other layouts.
- New `MediaThumbnail`: a picture at one shape (16:9 by default), cropped to fill and loaded lazily, with a video's length in the corner (`duration`, seconds or a word). If it is missing or fails it tries `fallbackSrc`, then shows an icon. `formatLength` is exported.
- New `TagField`: several values in one field as removable tags. Enter or a comma adds one, pasted text with commas becomes several, doubles are skipped, `normalize` tidies each value, and Backspace steps onto the last tag and removes it. Changes are announced.
- New `NewItemsPill`: sticks to the top of a live list and says how many new items wait ("3 new posts"); a press shows them. Pull to refresh is left out on purpose: in a browser the page already pulls to reload.
- New token `--mica-on-scrim`, for text over `--mica-scrim`.
- Icons: `bookmark`, `lightbulb`, `thumbs-up` and `thumbs-down`.
- Guidelines: moments, loading, pictures of things, several values in one field, new items in a live list, and the contrast of the text grays.

## 0.10.0

What slate's time-budget screens asked for, made general: a meter for time against a weekly limit, a way to pick a length of time, a small bar for time against an estimate, limits and budgets on the existing charts, a trailing value on menu items and two icons. Nothing is removed or renamed, and nothing looks different until an app uses the new pieces.

- New `CapacityMeter`: used, planned and a limit on one bar. The used part is solid, the rest of the plan light, and anything past the limit takes the danger color with a tick at the limit and "N over" in the danger text. With no limit set the bar is a dashed outline with words that say so (`unsetText`). Sizes md (label and numbers above) and sm (one line, for a sidebar or a phone). Values are plain numbers with a `format` function. A meter for screen readers, with a spoken value ("10h used of 40h, 30h planned").
- New `EstimateBar`: a small bar of time spent against an estimate, for a row or a card, with "1h 10m / 2h" beside it (`text={false}` leaves the bar alone). The overrun takes the danger color with a tick at the estimate; with no estimate the bar is an outline. It draws on the same track as `CapacityMeter`.
- New `DurationPicker`: a length of time from preset chips (15m to 1d by default) or typed text ("45m", "1h 30m", "1.5h", "1:30", "2d"). The value is in minutes; a day is `dayMinutes` long (480 by default, 0 turns days off). Text it can't read shows an error and keeps the last good value.
- New `parseDuration` and `formatDuration` for reading and writing lengths of time ("1h 30m", "1d 2h").
- `Sparkbars` takes `limit`: bars over it take the danger color and a faint dashed line marks it. Screen readers hear the limit and which values are over.
- `BarList` items take `budget`: a tick marks it on the bar, the part past it takes the danger color and the value turns danger.
- `Menu` items take `hint`, a muted value at the end of the row before its shortcut ("−2h", "3 open"), as `CommandPalette` rows already do.
- `TextField` takes `invalid`, to mark the field invalid when its message shows elsewhere (a `Field` around it).
- Icons: `bot` and `hourglass`.
- Guidelines: capacity, estimates, lengths of time, limits on trends, budgets on bar lists and menu hints.

## 0.9.0

What slate's Interests screens asked for, made general: a card that opens as one button, three small ways to show amounts, nine kit and hobby icons, row hints in the command palette and mono tags. Nothing is removed or renamed, and nothing looks different until an app uses the new pieces.

- New `Card`: a surface with a border, the large radius and a light shadow. With `onclick` or `href` the whole card is one button or link (name it with `label`), with keyboard focus and a lift on hover; buttons, links and fields inside keep their own presses. `selected` draws a ring and a soft wash in the card's `color` (a label hue, a state or any CSS color; the app accent by default) and sets `aria-current`. Sizes sm and md; `element` makes it a `li` or `article`.
- New `SlotMeter`: "n of cap" as a row of small bars and a count ("3 of 4"), a meter for screen readers. Bars past the cap turn warn and so does the count. `format` changes the count's words.
- New `BarList`: a list of labelled bars with their values, scaled to the largest or to `max`. Each bar can be split into a solid and a light part (`split`), carry a quiet `detail` before its value and a `note` line under it in a state's text color, and a `leading` snippet puts an icon chip before each label.
- New `Sparkbars`: a tiny column chart for a trend beside a number, about eight bars with the newest marked in a color and the rest gray (or a pale tint with `tone="tint"`). One image to screen readers, which hear the label and every value.
- Icons: `cpu`, `server`, `paddle`, `cog`, `package`, `printer`, `camera` and `compass`, in a new group for things, hobbies and kit. `cog` is a gear, apart from the `settings` sliders.
- `CommandPalette`: a command's `hint` shows muted at the end of its row, before its shortcut, for a state or a count ("Active", "3 open"). A second action on Shift-Enter already worked through `actions`; it is now tested and in the guidelines.
- `Badge` takes `mono`, which sets its text in Geist Mono, for short codes and keys (WRK, PER, v0.9.0).
- Guidelines: cards, limits, comparing amounts, trends, palette row hints and mono badges.

## 0.8.1

Fixes after 0.8.0. Nothing is removed or renamed, and nothing looks different with a mouse.

- `TimerToggle` has a 40px press area on touch screens, as the guidelines ask for touch targets, so a thumb can start a timer from a list row. It looks the same.
- `ListColumns`: every column but the main one needs a fixed `width`. Each `ColumnRow` is a grid of its own, so a column left at `auto` sized to its own row and stopped lining up with the header. The docs and guidelines now say so; no code changed.
- `./dev.sh` works behind a proxy that re-signs TLS (a company network, a cloud sandbox): when `NODE_EXTRA_CA_CERTS` points at a CA file, npm inside the image trusts it. It reaches the build as a secret and never lands in the image. Without it nothing changes, apart from one fresh `npm ci` the first time the image rebuilds.

## 0.8.0

What starting a timer in one press asked for. Nothing is removed or renamed, and nothing looks different until an app uses the new piece.

- New `TimerToggle`: a small play button that starts a timer and turns into a green stop button while it runs. It is a toggle button (`aria-pressed`) whose name stays the same, with "Start timer" or "Stop timer" as its tooltip, and `onchange` gets the state a press asks for. A press on it doesn't reach the row or card it sits in. With `reveal` it shows only on hover or focus of the nearest `.mica-reveal-scope` (add that class to the row), always while running, and always on touch screens. Sizes sm (22px, for list rows) and md (32px).
- Guidelines: a `TimerToggle` on each row or card that can be timed, beside the one `TimerBar`.

## 0.7.0

What wide screens asked for, made general: an item's panel that stays open beside a list or board, list rows that line up in columns, and two views of a habit's history. Nothing is removed or renamed, and nothing looks different until an app uses the new pieces.

- New `SplitView` and `SidePanel`. Put the content in a `SplitView` and a `SidePanel` in its `panel` snippet. From 1400px an open SidePanel sits beside the content, and the line between them drags it wider or narrower (arrow keys, Home and End on the line, which is a separator for screen readers); bind `width` to keep it. The content never gets narrower than `minContent`. Below `dockFrom` the SidePanel is a `Sheet` with the same props, so phones and narrow windows work as before. Escape closes it, focus moves in when it opens (`focusOnOpen={false}` keeps it where it is) and returns when it closes.
- `breakpoints.xl`, 1400px: from here a side panel can stay open beside the content.
- New `ListColumns` and `ColumnRow`: a row of column names over rows that share one grid. Each column has an id, a label (or a `head` snippet that draws its header cell), a width, an alignment and `hideBelow`, the list width under which it drops out. One column is the row's text, which opens the row as `ListRow`'s does; controls in other cells work on their own, and a press anywhere else in the row opens it. Rows take `current`, `selected`, `muted`, `description` and `data-*` as `ListRow` does, and `depth`, `expanded`, `ontoggle` and `onparent` as `TreeRow` does (a fold button before the main text, children stepped in), and fit in a `ListGroup`.
- `ListGroup`'s sticky header sits below a sticky `ListColumns` header when it is inside one (was at the top, under it).
- New `HistoryStrip`: the last weeks of a habit in one row, a week to a group, as many weeks as fit its space or a set number. Days are filled as in `MonthGrid` (`done`, `some`, `skipped`, `empty`, `off`), today has a ring, and with `onselect` the days are buttons moved between with the arrow keys. `show="months"` draws only the month names, for a column header over strips of the same width.
- New `WeekdayBars`: a bar per weekday from 0 to 1 with its value written over it (a percent unless `format` says otherwise), starting on Monday or Sunday, each named for screen readers ("Monday: 86%").
- Guidelines: where a side panel docks, when to line a list up in columns, and where `HistoryStrip` and `WeekdayBars` fit beside `DayStrip`, `MonthGrid` and `YearGrid`.

## 0.6.0

What slate's habits page and its first weeks on 0.5.0 asked for, made general: day and month views, icon chips, a done state for rings, grouped and context menus, and a pass on color. Nothing is removed or renamed. A few things look different (marked **Visual**): status, priority and busy dots now use color, and the current nav item's icon is darker.

- `Sheet` takes `fullscreenBelow`, the screen width in px below which it fills the screen and slides up. Default 640 (`breakpoints.sm`), as before; an app whose phone layout starts at another width (slate: 760) passes that, so the sheet changes with the rest of the layout.
- `Sheet` and `TextField` take `bind:ref`: the sheet's element while it is open, and the field's input or textarea, for focusing, selecting, scrolling or measuring them, as with Bits UI's components.
- `Field` takes `labelWidth` with `inline`: the label column's width, any CSS length, so the rows of a properties panel line up whatever their labels. Without it the label keeps a third of the row, at least 6rem.
- Each label hue has a text shade, `--mica-label-<hue>-text` (4.5:1 on the page and on the hue's `-soft` wash, light and dark), and an on-color, `--mica-on-label-<hue>`, for icons and ticks on the solid hue. `colorShades(color)` returns fill, soft, text and on for a hue name or any CSS color. `--mica-gradient-warm` runs orange up into amber.
- `ProgressRing` takes `doneStyle="tick"`: a full ring fills with its color and shows a check in the color's on-shade, and reaching full plays a short pop, ripple and burst (skipped with reduced motion, never on first paint). `toggle` makes a pressable ring a toggle button with `aria-pressed`, for a ring that a press marks done or not done.
- `Menu` items can be `{ heading: "Move to" }`: a small title over the items after it, up to the next heading or separator, which become one group named by it for screen readers.
- `Kbd` and `Menu` items draw key sequences: `keys={[["N"], ["P"]]}` shows N then P, read as "N then P". A menu item with a sequence describes it to screen readers, since `aria-keyshortcuts` can't hold one.
- `Menu` takes `opensOn="context"`: the trigger can be any element (a row, a card), and the menu opens where it is right-clicked, held on a touch screen, or given the context-menu key or Shift+F10. Built on Bits UI's context menu; the element keeps its own tab order.
- `StatusDot` shows its label in a mica `Tooltip` when the label is cut short by its space, and when `hideLabel` is set (in place of the browser's `title`). The dot isn't a tab stop; screen readers read the label as before.
- New icons: `in-progress` (a circle half drawn in), and activity icons `book`, `dumbbell`, `drop`, `pen` and `music`, for habits, goals and categories.
- New `IconChip`: an icon (or an emoji or letter) on a rounded tile in a label hue's soft wash, the icon in the hue's text shade. Sizes sm 28, md 36, lg 52. For habits, projects, categories, anything shown by an icon and a color in front of its name.
- New `DayStrip`: a week of days to pick one from (a radio group with arrow keys), with arrows to step back through weeks and days after today (or `max`) turned off. `marks(date)` draws each day's ring as a segment per thing due, filled in its color when done. Today reads "Today"; `weekStart` and `locale` as in `YearGrid`.
- New `MonthGrid`: a month calendar showing how each day went, `done` filled in the color with its on-color number, `some` washed, `skipped` hatched, `empty` gray, `off` (nothing due) blank. Today has a ring, days after today (or `max`) are faded, arrows step through months, and with `onselect` the days are buttons moved between with the arrow keys. Days are named for screen readers ("Mon, Dec 7: done").
- Meaning colors. A new state, info (`--mica-info`, `-solid`, `-text`, `-soft`, `--mica-on-info`, blue), for things moving or waiting on someone, and `--mica-on-ok`. `ok`, `warn`, `danger` and `info` work as a `color` wherever a component takes one (`Badge`, `ProgressRing`, `ProgressBar`, `IconChip`, `DayStrip` marks, `MonthGrid`, `YearGrid`, `colorShades`), exported as `stateTones`. **Visual:** `StatusIcon` in review is blue (was green) and done is a green disc with a white tick (was the accent); a busy `StatusDot` pulses blue (was the accent); an urgent `PriorityIcon` is a red box (was amber) and high fills its bars amber. `Badge`'s soft variant takes the hue's text shade, so its words meet 4.5:1.
- App accent: `--mica-app-accent`, `-soft`, `-text` and `--mica-on-app-accent`, an app's own color for its mark and for where you are: the current `NavItem`'s icon, the current `ListRow`'s bar, the current `TabBar` tab and `AppMark`'s default tile. Buttons, checked controls and focus keep the monochrome accent. It follows the accent until an app sets it; `appAccent("teal")` (a hue, a state or any CSS color) returns the four as a style string for the root element or any wrapper. With no app accent set, the only change is the current nav item's icon, now in the text color (was secondary). `AppMark` with a `color` draws its letter or icon in that color's on-shade.
- Tinted surfaces. `Panel` takes `color` (a hue, a state or any CSS color) to call a panel out: a soft wash of the color over the surface and a line in it, with normal text. Selected and current `ListRow`s are washed in the app accent's soft shade, and a selected `Board` card takes the app accent's line and wash; with no app accent set, rows look as before and a selected card gets a faint gray wash.
- Guidelines: the Color section now says where color goes. Gray is the base and color is for meaning: state (ok, warn, danger, info), labels (nine hues) and the app accent, each meaning one thing; the job of each shade (solid, soft, text, on); keep solid color on small marks and at most one called-out panel per view; never color alone. Badges and lists follow, and a line on `DayStrip`, `MonthGrid` and `YearGrid` together.

## 0.5.0

mica's components are now built on [Bits UI](https://bits-ui.com), and the look follows bits-ui.com. This release also carries everything planned for 0.4.0, which was never tagged. Breaking changes are marked **Breaking** below; read those before upgrading from 0.3.0.

### Bits UI and the new look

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
- `SegmentedControl` is built on Bits UI's `RadioGroup`, with unchanged props and the same radio behaviour: the arrows (now wrapping), Home and End choose a segment. It looks like bits-ui.com's tab list: a tinted, inset track with 4px padding, semibold labels, and a raised segment with a small shadow for the choice. **Breaking:** the chosen segment carries `data-state="checked"` (it still has `aria-checked="true"`), and segments are 8px shorter than the control height instead of 4px.
- `Checkbox` is built on Bits UI's `Checkbox`: a `button` with `role="checkbox"` and `aria-checked` (`"mixed"` when indeterminate), plus a hidden input for forms. `checked`, `indeterminate`, `shape`, `size`, `disabled`, `name`, `value` and `required` work as before. The box is 20px (16px small) with a 6px radius, after bits-ui.com, and presses in slightly. **Breaking:** other attributes go on the button rather than a native `<input>`. `onchange` now receives the new state (`(checked: boolean) => void`) instead of a DOM event. Tests that read `input.checked` or `.indeterminate` should use `aria-checked`.
- `Switch` is built on Bits UI's `Switch`: a `button` with `role="switch"` and `aria-checked`, plus a hidden input for forms. `checked`, `description`, `size`, `disabled`, `name`, `value` and `required` work as before. It is 40 by 24px (32 by 20px small), with a tinted, inset track when off and a solid accent track when on, after bits-ui.com. **Breaking:** other attributes go on the button rather than a native `<input>`, and `onchange` receives the new state (`(checked: boolean) => void`) instead of a DOM event.
- `ToggleButton` is built on Bits UI's `Toggle`, with unchanged props and `aria-pressed`. When on, it has a muted fill and full-strength text (it was accent-tinted), and it presses in slightly, after bits-ui.com. **Breaking (visual):** style a pressed toggle with `[data-state="on"]`; `aria-pressed="true"` still works.
- `CardDisclosure` opens and closes through Bits UI's `Collapsible`. Props, `aria-expanded` and the label are unchanged.
- `ListGroup` folds through Bits UI's `Collapsible`. Props, `collapsed` binding and the slide are unchanged. It now has tests.
- `ProgressBar` is built on Bits UI's `Progress`, with unchanged props and ARIA. The track is tinted and inset, after bits-ui.com.
- New `Tooltip`, on Bits UI's `Tooltip`: a short phrase or snippet shown on hover or keyboard focus, linked to its trigger by `aria-describedby`. It takes `content`, a `trigger(props)` snippet (as `Menu` does), `side`, `align`, `delay` (default 400ms), a bindable `open` and `disabled`. It portals to the body and keeps the theme of the section its trigger sits in. `themeHere()` in `floating.ts` takes an optional element to read the theme from.
- New `Popover`, on Bits UI's `Popover`: a small panel, such as a form or filters, next to its trigger. It takes a `trigger(props)` snippet, children that receive `{ close }`, `label`, `side`, `align`, `width` (`sm` 240px, `md` 320px, or `auto`) and a bindable `open`. Escape and outside presses close it, and focus returns to the trigger. Keys typed inside don't reach app shortcuts, while ⌘, Ctrl and Alt chords still pass.
- New `Tabs`, on Bits UI's `Tabs`: a named tab list with one panel showing at a time. It takes `tabs` (`{ value, label, count?, disabled? }`), a bindable `value` that defaults to the first tab, `label`, a `panel(value)` snippet, `width` (`fit` or `fill`) and `manual`, where arrows move focus and Enter switches. Arrows wrap and skip disabled tabs, and a long list scrolls sideways. It is styled like `SegmentedControl`, after bits-ui.com's tabs. `TabBar` stays as the app's bottom navigation.
- New `Slider`, on Bits UI's `Slider`: one value, or a range when `value` is `[low, high]` (each thumb is named "<label> minimum" and "maximum"). It takes `min`, `max`, `step`, `label`, `format` for the spoken value, `disabled`, `size`, `onchange` while dragging and `oncommit` when a drag or key press ends. Arrow, Page, Home and End keys move the thumb and don't reach app shortcuts. Styled after bits-ui.com: a tinted inset track, an accent range and a white thumb.
- New `Accordion`, on Bits UI's `Accordion`: titled sections that expand in place. It takes `items` (`{ value, title, disabled? }`), a `content(item)` snippet, `multiple`, a bindable `open` (the values of open items), `level` for the title headings (default 3) and `onchange`. Titles are buttons inside headings, and each open body is a region named by its title. Arrow keys move between titles. Styled after bits-ui.com: hairline dividers, a rotating chevron and a slide.
- New `RadioGroup`, on Bits UI's `RadioGroup`: one choice from a short list, each option with an optional description. It takes `options` (`{ value, label, description?, disabled? }`), a bindable `value`, `label` (shown, or hidden with `hideLabel`), `orientation`, `name`, `required`, `disabled` and `onchange`. Arrows move and choose, wrapping and skipping disabled options. The radios match `Checkbox`: 20px, a line-strong ring, and an accent fill with a dot when chosen.
- New `ToggleGroup`, on Bits UI's `ToggleGroup`: a row of toggles where one is pressed at a time when `value` is a string ("" for none), or several when it is an array. It takes `items` (`{ value, label, icon?, disabled? }`), `label`, `iconOnly` (labels still name the buttons), `size`, `disabled` and `onchange`. Arrows move and wrap. Styled after bits-ui.com: a raised, bordered group with muted pressed items.
- `Board` drags cards with [SortableJS](https://github.com/SortableJS/Sortable) in place of mica's own pointer code. `onmove(item, to, index)`, keyboard moves (Shift and the arrows), click or tap to open, controls inside cards, `DragHandle`, the "Move to …" gap and the live announcement all work as before. Escape still cancels a drag. Cards animate into place as they reorder. **Breaking (touch):** on touch screens a short hold (180ms) picks up a card, by its handle or anywhere on it. A swipe still scrolls and a tap still opens. Before, only a `DragHandle` dragged on touch, and it started at once. Adds `sortablejs` as a dependency.
- **Breaking:** removed `follow`, `place`, `onPressOutside` and their types (`Align`, `FollowOptions`, `PlaceOptions`, `Placement`, `Side`) from the package. Bits UI now places and dismisses mica's layers. For a custom layer, use Bits UI's `Popover` or mica's `Popover`. `portal` and `containKeys` stay, and `themeHere` is now exported. `portal` always moves to the end of `<body>`, because modal dialogs are no longer native `<dialog>` elements in the top layer.
- `TimeField` is built on Bits UI's `TimeField`: a named group with an hour, minute and AM/PM spinbutton, in place of a free-typed text box. `value` ("HH:MM"), `label`, `hour12`, `step` (now the minute arrows), `disabled`, `size` and `id` work as before, and `required` and `name` are new. Keys typed into it don't reach app shortcuts. **Breaking:** free text like "930p" is no longer parsed: people type each part, e.g. 9, 30, P. `placeholder` is removed, since empty parts show dashes. Tests that read the text box should use the spinbuttons.
- `AppMark` loads its `src` image through Bits UI's `Avatar`. The first letter shows until the image loads, and stays if the image fails, instead of a broken image. Props are unchanged.

### Also in 0.5.0 (planned as 0.4.0)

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
