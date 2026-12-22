# Interaction patterns

How common jobs work in every app built on mica, so the same action is found in the same place and behaves the same way. The [guidelines](guidelines.md) say how things look; this page says where they go and how they act. When an app needs a pattern this page doesn't cover, add it here first.

## Creating things

Every app creates things the same three ways, and each one opens the same dialog.

- **One global "New".** The sidebar has one "New" button near the top. It opens a small `Menu` listing everything the app can create ("Issue", "Project", "Habit"), most common first, each with its shortcut. There is no second create button elsewhere in the sidebar, and no page-specific create action hides inside it.
- **C creates the most common thing.** Pressing C anywhere outside a text field opens the quick-add for the app's most common item (an issue in an issue tracker). Other items get a two-key shortcut shown in the "New" menu, such as `N` then `P` for a project. The "New" menu, the command palette and the page header all show the same shortcut.
- **"New X" where the list is.** Each list page (projects, habits) has a "New project" `Button` in its `PageHeader` actions, `secondary` unless creating is the page's main job. The same action sits in the page's `EmptyState`, as its `primary` button, so a new person sees it without looking for it.
- **Quick-add first.** Creating opens a headerless `Dialog` (`headerless`, near the top of the screen): one title field with focus in it, the few properties people set most often as small controls under it, and Enter to save. A "More options" link opens the full dialog with everything typed so far carried over. Cmd+Enter saves and keeps the quick-add open for the next one.
- **Where it lands.** A new item is created in the context it was started from (the project page creates in that project, the board column in that status) and shows up in place, focused or selected, without a full reload. A toast confirms only when the new item isn't visible from where the person is, with "Open" as its action.

## Navigation

- **Sidebar on wide screens, tab bar on phones.** The `Sidebar` holds the app's places in `NavSection`s: the global "New" and search at the top, the main places next (Inbox, My issues, Today), then the person's own lists (projects, spaces). A `NavItem` shows a count only for things waiting on the person, never a total. A list with a page of its own, such as all projects, opens it from its `NavSection`'s title (`href` or `onclick`). A `NavItem` can hold nested `NavItem`s (one level is easiest to scan) that fold with its arrow; its name still opens its own page, and the app remembers what is folded. Below 760 px the sidebar becomes an overlay opened from the header, and the four most used places move to the `TabBar`.
- **One switcher for the workspace.** When an app holds several workspaces, accounts or spaces that each have their own places, a `Switcher` sits at the top of the `Sidebar` and names the current one. Opening it lists them with a tile and, where the app has one, a short id in the hint ("WRK"); the current one is marked, and picking it again does nothing. Actions that manage the list ("New space", "Manage spaces") sit below a separator, in the same words as everywhere else. A view across all of them ("All spaces") is just one more item the app passes. With none yet, the switcher says so ("No spaces yet") and keeps its actions, so the first one can be made from there. On phones the switcher stays at the top of the overlay sidebar; in an app with no sidebar use `variant="title"` in the header.
- **The command palette reaches everything.** Cmd+K (Ctrl+K elsewhere) opens the `CommandPalette` from anywhere, including inside a panel. It lists places ("Go to"), actions ("Create issue") and items by name. Every action in a menu, header or shortcut also exists in the palette, under the same words.
- **One way back.** Opening an item from a list shows it in a `Panel` beside the list on wide screens and as its own page on phones. Escape or the panel's close button returns to the list with the same row selected and scrolled into view. The browser's back button does the same.
- **The URL says where you are.** Every place and every open item has its own URL, so a reload, a link or a new tab shows the same thing.

## Page headers

- Every page starts with a `PageHeader`: the page's name as the one `h1`, a breadcrumb when the page sits inside something else ("Work / Website redesign"), and actions on the right.
- Actions run left to right: view controls (a `SegmentedControl` for list or board, filters), then a "More" ghost button with a `Menu` for everything else, then the page's "New X" last, at the right edge. Keep it to those three groups. On narrow screens the header wraps rather than hiding actions.
- Groups inside a page use a `Subhead`, with its count and its own small actions.

## Moving between pages

`pageTransition` from `mica/navigation` runs whatever shows the other page and animates the change, with any router or none:

```svelte
<main data-mica-page>…</main>
```

```ts
import { pageTransition } from "mica/navigation";

const item = (id) => ({ item: () => document.getElementById(id) });

pageTransition("forward", () => goto(`/notes/${id}`), item(id));
pageTransition("backward", () => goto("/notes"), item(id));
pageTransition("next", () => goto(`/notes/${nextId}`));
```

- **A level in or out:** `forward` and `backward`, the everyday one: rows, links, a page's back button.
- **Neighbors:** `next` and `previous`, between items of the same list.
- **A card into its page:** `expand` and `collapse`, with `item`. Material keeps it for few levels and moments worth it; on something opened all day it is too much, so rows slide.
- **Places in the sidebar or tab bar** aren't a level apart: change those at once.
- **`data-mica-page`** goes on the element whose content changes, so the rest stays still; without one the whole window moves. A bar of yours that sticks over that element stays on top with a `view-transition-name` of its own.
- **`item`** is the row or card the page opens from, looked up again on the way back: it gets the focus, and the list is scrolled to where it was.
- **Load first.** The screen holds still while the change runs.
- **The browser's own Back** goes through your router: call `pageTransition("backward", …)` from its hook, such as SvelteKit's `onNavigate`.

## Empty states

- An empty list says what goes there and how to add the first one: `EmptyState` with a short title ("No projects yet"), one line on what a project is for, and the same "New project" action as the header, as its `primary` button.
- An empty result of a search or filter says so and offers to clear it ("No issues match these filters", "Clear filters"), not a create action.
- A list that is empty because the work is done says that kindly and plainly ("Nothing left for today"), with no action. Use the `inline` variant inside a group or a board column.

## Confirmations and destructive actions

- **Prefer undo to asking.** Archiving, moving, completing and deleting a single item happen at once and show a toast with "Undo" for eight seconds. Nothing is asked first.
- **Ask only when undo can't work.** Deleting many items at once, deleting something other people use, or anything that can't be restored gets a `ConfirmDialog` (an `alert` `Dialog`): the title names the thing ("Delete 12 issues?"), one line says what is lost, and the buttons are "Cancel" and a `danger` button that repeats the verb ("Delete issues"). Focus starts on "Cancel". When confirming runs something slow, `onconfirm` returns a promise and the button shows loading until it is done; if it fails the dialog stays open and says why.
- **Never ask twice.** An action confirmed in a dialog doesn't also get an undo toast saying the same thing; it gets a plain toast ("12 issues deleted") only when the result isn't visible.
- **Failures stay.** A failed save or sync shows a `problem` toast that stays until dismissed and says what to do ("Couldn't save. Check your connection and try again", with "Retry"). The item stays as the person left it, marked as not saved.

## Forms

- **Enter submits.** A dialog with fields is one form: give the `Dialog` an `onsubmit` and its main button `type="submit"`, so Enter in any single-line field saves, the same as pressing the button. Multi-line fields keep Enter for new lines; Cmd+Enter saves there.
- **Focus starts in the first field** (`autofocus`), with any text in it selected when it is an edit.
- **Errors wait.** A field's error shows after the person leaves the field or submits, not while they type the first letter, and says what to do ("Add a name", "WRK is taken"). On submit, focus moves to the first field with an error. The error goes as soon as the value is fixed.
- **Live edits, one Done button.** When each change stands on its own and is easy to undo, like a project's name or a settings toggle, save it as it happens and give the dialog one primary `Done` button, with no Cancel and no `onsubmit`. Escape, the close button and Done all just close it, since nothing is waiting to be saved. Use Save and Cancel instead when changes only make sense together or cost something to make, like a new item or an import.
- **While it saves,** the submit button shows `loading` and keeps its label; the fields stay as typed. A failure keeps the dialog open with the reason under the field it concerns, or as a line above the buttons when it concerns none.

## Groups people make

Workspaces, spaces, folders, lists and boards that people create themselves all work the same way.

- **Pick from the top of the sidebar.** When each group has its own places, a `Switcher` at the top of the `Sidebar` shows the current one and lists the rest, with "New" and "Manage" actions below them (see Navigation). When groups are only filters, they are `NavItem`s in a `NavSection` instead.
- **Create in a small dialog.** "New space" opens a `Dialog` with `onsubmit`: a name field with focus, and, when the app shows a short key in ids (WRK-12), a `mono` key field filled in from the name as it is typed until the person edits it. The key's help says what it is for and its rules ("Two to four letters, used in ids like WRK-12"); a key that is taken or breaks a rule gets an error that says which. The new group opens once it is made.
- **Rename in the same dialog,** titled for the edit ("Rename Garden"), with the current values filled in and "Save" as its button. If the app lets a key change, the help says what happens to ids already in use.
- **Delete like anything else.** Deleting a group follows Confirmations: when what goes with it can't be brought back, a `ConfirmDialog` names the group and says how much goes with it ("Its 12 tasks are deleted too"). After deleting the current group, the app moves to the next one, or to the empty state when none is left.
- **A manage page for the list.** "Manage spaces" opens a page with a `ListRow` per group (tile, name, key) and its actions in a row `Menu`, plus "New space" in the `PageHeader`.
- **None yet.** With no groups the Switcher says so and keeps its "New" action, and the main area shows an `EmptyState` with the same "New space" as its `primary` button.

## Keyboard

The same keys do the same things in every app. Single-letter shortcuts only fire outside text fields, and never while a menu, dialog or palette is open.

| Keys               | Does                                                                         |
| ------------------ | ---------------------------------------------------------------------------- |
| Cmd/Ctrl+K         | Command palette                                                              |
| C                  | Quick-add the most common item                                               |
| /                  | Focus search or the list's filter                                            |
| Up, Down (or J, K) | Move through a list                                                          |
| Enter              | Open the selected item                                                       |
| Escape             | Close the top layer: menu, then dialog, then panel; then clear the selection |
| Shift+arrows       | Move the focused card on a board, or a row in an ordered list                |
| X                  | Select the focused row, for bulk actions                                     |
| Cmd/Ctrl+Enter     | Save a dialog or a comment                                                   |
| ?                  | Show all shortcuts                                                           |

- Show shortcuts where people look for actions: in `Menu` items, in the "New" menu, in the palette, and in the tooltip that a `Button`'s `shortcut` or a `SegmentedControl` option's `hint` shows on hover and keyboard focus, drawn with `Kbd`. Use the platform's symbols (⌘ on Apple devices, Ctrl elsewhere).
- Every shortcut has a visible way to do the same thing with a pointer. A shortcut is a faster path, never the only one.

## Reordering lists

- **Drag rows, or move them from the keyboard.** A list people order by hand sits in a `ListDrag`: a row drags by a press anywhere on it (a hold on touch), and its `DragHandle` moves it from the keyboard with Space, the up and down arrows and Space again. Escape puts it back.
- **Move a row by dropping it on a place.** When rows belong to groups but have no order of their own in them, like the projects under each area in a `Sidebar`, use `<ListDrag reorder={false}>`: a row is dropped on another `NavItem` or `ListGroup` header, which lights up, and nothing else moves. Its `DragHandle` does the same from the keyboard: the arrows go from place to place and Space drops. Put the `ListDrag` around both the list and the `Sidebar` to drop rows from a page there too.
- **Drop on a group to change the group.** In a grouped list, dropping a row on a group's header moves it into that group, even a folded one, so changing a status or a frame is one drag. The app decides where in the group it lands.
- **One move, one save.** A drag reaches the app as one `onmove` when it is let go, so it saves once and offers one Undo.

## Calendars

- **One grid for every range.** Day, 3-day and week views are one `TimeGrid` with a different `dates` list; a `SegmentedControl` in the page header switches them, and the header's arrows step by the range shown. A month is a `MonthGrid`. On phones, show one day, or three in landscape.
- **Blocks for what's planned, outlines for what happened.** Tasks and events are filled `CalendarBlock`s, an event in its calendar's color, a task with its `StatusIcon`. Time that is a record rather than a plan, such as tracked time, is an `outline` block beside the plan.
- **Untimed things on top.** Items with a day but no time sit in the all-day lane, not at midnight.
- **Every drag has another way.** Moving, resizing and scheduling by drag also work from the keyboard (Shift and arrows, Alt and Shift for length) or from the item's panel, where its day, time and length are fields. Dropping from a list onto a `DayStrip` day or a `TimeGrid` slot is a shortcut for setting the day or time there.
- **One move, one undo.** A drag, or a run of Shift+arrow presses, previews in place and reaches the app as one `onmove` or `onresize` when the pointer or the keys are let go, so it saves once and offers one Undo.

## Sub-tasks

A sub-task is a task that belongs to another one. People turn sub-tasks on as a view option with two settings, **Nested** and **Separate**, and every list, board and search follows the same rules.

- **Nested (default).** A parent shows its sub-tasks under it. In a list they are `TreeRow`s one level in, with a guide line back to the parent; the parent's fold button and the Left and Right arrow keys hide or show them. On a board the parent's card carries a `CardDisclosure` bar that opens the sub-tasks inside the card, where they can be ticked without opening anything. A sub-task is never shown twice: it sits under its parent, not also on its own in a group or column.
- **Separate.** Every task, sub-task or not, is its own row or card, grouped and sorted like the rest. Use it to see all the work in one status at once.
- **Progress on the parent.** A parent shows how many of its sub-tasks are done with `ProgressCount`: the short form ("1/3") on a list row, the long form ("1 of 3 done") on a card or in a panel. It turns green when all are done.
- **The parent line.** A sub-task shown away from its parent gets a `ParentLine` ("↳ OPS-3 Plan the launch…") that opens the parent: in Separate mode, in search results, in another status's group, and anywhere its parent is filtered out. When the sub-task sits right under its parent, the line is left out, since the tree already says it.
- **Search.** A search finds sub-tasks by their own words. In Nested mode, a matching sub-task whose parent also matches sits under it; one whose parent doesn't match shows on its own, with its parent line.
