# Flutter apps

One Flutter app runs on iPhone, iPad, Mac, Windows and Android. Its parts are Flutter's own Material ones; mica gives them its colors, font and shapes, and adds a frame for the whole app and a few small parts of its own.

[The example](../flutter/example/main.dart) shows it: a wide window with its menu [open](../flutter/test/today-wide-light.png) and [closed](../flutter/test/today-wide-closed-light.png), and a phone [in light](../flutter/test/today-light.png), [in dark](../flutter/test/today-dark.png), [with its menu](../flutter/test/today-menu-light.png) and [with large text](../flutter/test/today-large-text.png).

## Add it

You need Flutter 3.50 or newer. In your app's folder, run:

```sh
flutter pub add mica --git-url=https://github.com/Nikhil-Paleti/mica --git-path=flutter
```

Then set the theme once:

```dart
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() => runApp(
  MaterialApp(
    theme: MicaAccent.blue.light,
    darkTheme: MicaAccent.blue.dark,
    home: const HomePage(),
  ),
);
```

That is all. Every Material part now looks like mica, in light and dark as the device is.

Import `material_ui`, not `flutter/material.dart`. It is the same library, which Google moved into a package of its own; the old one is deprecated and doesn't see this theme. New Flutter apps have it already, and `flutter pub add material_ui` adds it to an older one.

## Use it

- **Colors:** `ColorScheme.of(context).primary` and Material's other roles, the same as the web's [tokens](theming.md).
- **Text:** `TextTheme.of(context).titleMedium` and Material's other styles, in Google Sans Flex. On Mac, Windows and Linux it has the web's sizes, weights and spacing. On a phone or tablet the weights are the same, the text people read is one step larger and rows are taller. Your app does nothing for this.
- **Text in a Mac app:** macOS draws text thicker than a browser does, so there mica draws every weight a little lighter, your own bold text too, and no word gets wider or narrower. One number sets how much: `_macGrade` in `flutter/lib/src/theme.dart`. A style that sets `fontVariations` itself leaves it out.
- **Code:** `Text(id, style: micaCode)` draws code, IDs and patterns in Google Sans Code. It changes only the font, so it works in a row's title and in a `TextField`, at the size, weight and color of the text there. In a Mac app it looks a little heavier than the text beside it, because this font has no lighter grade.
- **The app's color:** one of eight `MicaAccent`s. For a picker, list `MicaAccent.values`, show each one's `lightColors.primary`, save its `name` and read it back with `MicaAccent.values.byName(name)`.
- **Tags, projects and dots:** `MicaLabel.green.color(context)`, and `onColor(context)` for what sits on it.
- **A wide window or a phone:** `context.isWide` is true from 640 pixels. `MicaFrame` and `MicaListRow` change there by themselves; use it where your page does too.
- **List rows:** put each `ListTile` in a `MicaListRow`, and give the list no padding at its sides. On a phone a row is 72 high or more, with its circle in the middle, so give a long title `maxLines: 2` there. Each row is a rounded block of its own, as in the web's lists, and its corners open up under the pointer and when it is pressed or focused. `selected: true` gives the open row the accent's soft fill. `muted: true` makes the title of something finished gray.
- **Actions on a row:** `trailing: MicaRowActions(actions: [IconButton(...)], child: Text('9 AM'))` shows the actions in place of the time while the row is under the pointer or has the keyboard's focus. Give each one a `tooltip`: a screen reader offers them by that name.
- **A circle to tick:** `MicaStatusCircle(MicaStatus.half, label: MicaLabel.amber, semanticLabel: 'Started', onTap: ...)` is empty, half full or done. `ring: colors.error` gives its ring another color until it is done, for how urgent something is. It fits in a `ListTile`'s `leading`.
- **Menus:** Flutter's `MenuAnchor` and `DropdownMenu` look like the web's menu by themselves. Give them `alignmentOffset: const Offset(0, 6)` to leave the web's gap under the button. `PopupMenuButton` has the same panel, but Flutter keeps its rows square and gives a theme no say in it, so prefer `MenuAnchor`.
- **A menu to choose from:** in a `MenuAnchor`, `MicaMenuOption(label: 'Docs', hint: '12', selected: true, closeOnActivate: false, onPressed: ...)` has a check and the accent's soft fill, where Flutter's `CheckboxMenuButton` has a square box. See [light](../flutter/test/menus-light.png) and [dark](../flutter/test/menus-dark.png).
- **A week:** `MicaWeekStrip(day: DateTime.now(), hasDot: (day) => ..., onSelected: (day) => ...)` fills the current day and puts a dot under each day with something on it.
- **A bar in parts:** `MicaSegmentedBar([(45, gray), (30, blue)], semanticLabel: '45 of 75 minutes done')` takes any lengths and colors.

```dart
ListView.builder(
  itemCount: names.length,
  itemBuilder: (context, i) => MicaListRow(
    index: i,
    count: names.length,
    child: ListTile(title: Text(names[i]), onTap: () {}),
  ),
)
```

## The frame

`MicaFrame` goes around all of your app's pages: as `home`, with the current page as its `child`, or in a router's shell. Don't put it in `MaterialApp.builder`, where Flutter has no place for tooltips yet.

```dart
MicaFrame(
  logo: Image.asset('assets/logo.png'),
  name: 'Garden',
  search: (leading, trailing) => SearchBar(
    hintText: 'Search',
    leading: leading,
    trailing: trailing,
    onSubmitted: search,
  ),
  places: const [
    NavigationDestination(icon: Icon(Icons.yard_outlined), label: 'Beds'),
    NavigationDestination(icon: Icon(Icons.grass), label: 'Seeds'),
  ],
  place: 0, // null on a page that is not one of the places
  onPlace: (i) => ...,
  action: FloatingActionButton.extended(
    onPressed: add,
    icon: const Icon(Icons.add),
    label: const Text('New'),
  ),
  menu: [
    MicaMenuItem(icon: Icons.inbox_outlined, label: 'Inbox', count: 3, onTap: ...),
    const Divider(),
    MicaMenuItem(
      icon: Icons.home_outlined,
      label: 'Rooms',
      action: IconButton(...), // adds one, for example
      expanded: roomsOpen,
      onExpand: () => setState(() => roomsOpen = !roomsOpen),
      onTap: ...,
      children: [
        MicaMenuItem(icon: Icons.kitchen_outlined, label: 'Kitchen', onTap: ...),
      ],
    ),
  ],
  actions: [IconButton(...)],
  child: page,
)
```

- **A wide window** has a top bar, the menu with the action on top, and the page in a rounded panel. The menu button shrinks the menu to its icons, with their names under them as in Material's navigation rail, and the page takes the room. A name that is too long ends in dots, and a count becomes a badge. The items under an item are hidden until the menu opens again: when one of them is the current page, the item above it is marked.
- **The menu has every page.** The `places` are a phone's tabs and nothing else, so a wide window needs them in the `menu` too. `if (context.isWide)` leaves an item or a `Divider` out on a phone.
- **From 640 to 900 pixels** the menu starts as icons and opens over the page.
- **A phone** has the menu button in the search bar, the places as tabs, and the action above them. Leave 88 pixels free at the end of a list, so the action doesn't cover its last row.
- **Remember the menu, or open it from code:** `initiallyOpen` and `onMenuChanged` are for a window of 900 pixels or more. `toggleMenu` does what the menu button does, at any size:

```dart
final frame = GlobalKey<MicaFrameState>();

MicaFrame(
  key: frame,
  initiallyOpen: menuWasOpen,
  onMenuChanged: (open) => save(open),
  ...
)

frame.currentState!.toggleMenu(); // from a keyboard shortcut, for example
```

- **A Mac window without a title bar** has its buttons over the app. `barInset: 80` leaves room for them at the start of the top bar, whose search bar moves over only for a long name, and before the search bar in a narrow window. Pass 0 in full screen.
- **Items under an item** go in its `children`, joined to it by a line. Its arrow opens and closes them, and its name still opens its own page. Your app keeps `expanded`, so it can remember it. Keep it in a `ValueNotifier` or a small widget of its own, so that only these items are built again and the fold starts at once. After seven items, a "Show more" row opens the rest: `moreLabel` is its text. `MicaMenuHeading` is for a plain heading above items.

## Change it

The colors come from the web's CSS: `./dev.sh theme` writes `flutter/lib/src/palette.dart`. The rest is in `flutter/lib/src/theme.dart`, which sets only what differs from Flutter's defaults. Check a change with `./dev.sh flutter`, and redraw the pictures with `./dev.sh flutter test --update-goldens`.
