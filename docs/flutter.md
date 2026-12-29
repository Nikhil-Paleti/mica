# Flutter apps

One Flutter app runs on iPhone, iPad, Mac, Windows and Android. Its parts are Flutter's own Material ones; mica gives them its colors, font and shapes, and adds four small parts of its own.

[The example](../flutter/example/main.dart) shows it: a phone [in light](../flutter/test/today-light.png), [in dark](../flutter/test/today-dark.png) and [with large text](../flutter/test/today-large-text.png), and [a wide window](../flutter/test/today-wide.png).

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
- **Text:** `TextTheme.of(context).titleMedium` and Material's other styles, in Google Sans Flex. On Mac, Windows and Linux it has the web's sizes. On a phone or tablet, the text people read is one step larger and rows are taller. Your app does nothing for this.
- **The app's color:** one of eight `MicaAccent`s. For a picker, list `MicaAccent.values`, show each one's `lightColors.primary`, save its `name` and read it back with `MicaAccent.values.byName(name)`.
- **Tags, projects and dots:** `MicaLabel.green.color(context)`, and `onColor(context)` for what sits on it.
- **List rows:** put each `ListTile` in a `MicaListRow`, which gives it a shape of its own. `muted: true` fades the title of something finished.
- **A circle to tick:** `MicaStatusCircle(MicaStatus.half, label: MicaLabel.amber, semanticLabel: 'Started', onTap: ...)` is empty, half full or done. It fits in a `ListTile`'s `leading`.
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

## Change it

The colors come from the web's CSS: `./dev.sh theme` writes `flutter/lib/src/palette.dart`. The rest is in `flutter/lib/src/theme.dart`, which sets only what differs from Flutter's defaults. Check a change with `./dev.sh flutter`, and redraw the pictures with `./dev.sh flutter test --update-goldens`.
