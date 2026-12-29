# Apple apps

How an iPhone, iPad, Mac or Apple Watch app built on SwiftUI looks. mica's components are for the web, so these apps use Apple's own parts and take the colors and the font from mica.

## The rule

**Follow Apple on Apple devices and Google on the web. mica's colors and font are the same on both.**

When something about a screen is open, ask in this order:

1. **Is it about color or the font?** Use mica's.
2. **Is it anything else in an Apple app?** Do what Apple's [Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) say.
3. **Is it anything else on the web?** Do what Google's [Material 3](https://m3.material.io) says, as the [guidelines](guidelines.md) do.

If the answer isn't there, decide it once, for every app, and add it to this page.

## Color

The names are the roles of [theming](theming.md#your-apps-color), under the words an app needs.

| Color, and what it is for                                   | mica role                                  |
| ----------------------------------------------------------- | ------------------------------------------ |
| **Page:** the background of every page                      | `surface`                                  |
| **Row:** list rows and cards                                | `list-item-container`                      |
| **Sheet:** sheets, a step lighter in dark                   | `surface`, `surface-container-low` in dark |
| **Text:** titles, names and body text                       | `on-surface`                               |
| **Second text:** second lines, values and hints             | `on-surface-variant`                       |
| **Line:** the lines between rows                            | `outline-variant`                          |
| **Accent:** the filled button, links and the current tab    | `primary`                                  |
| **On accent:** text and icons on the accent                 | `on-primary`                               |
| **Selection:** the current sidebar row, a chip with a value | `secondary-container`                      |
| **Switch:** switches that are on; Apple's knob is white     | `primary`, the light one in both           |
| **Control:** empty circles and outlines, never text         | `outline`                                  |
| **Problem:** late, failed and urgent                        | `error`                                    |
| **Labels:** tiles, dots and bars for things people name     | `label-red` and the others                 |

### In your app

mica is a Swift package too, with the web's own colors and font and nothing else. In Xcode, choose File > Add Package Dependencies, enter `https://github.com/Nikhil-Paleti/mica` and pick **Up to Next Minor Version**. It needs iOS 17, macOS 14 or watchOS 10.

```swift
import Mica
import SwiftUI

@main
struct ExampleApp: App {
  var body: some Scene {
    WindowGroup {
      HomeView().micaAccent(.blue).micaFont(.body)  // once, on the root view
    }
  }
}

struct HomeView: View {
  @State private var isOn = true

  var body: some View {
    List {
      Text("Planned").micaFont(.title3)
      Group {
        Text("Since Monday").foregroundStyle(MicaColor.secondText)
        Toggle("Reminders", isOn: $isOn).tint(MicaColor.switchOn)
      }
      .listRowBackground(Rectangle().fill(MicaColor.row))
    }
    .scrollContentBackground(.hidden)
    .background(MicaColor.page)
  }
}
```

- **`MicaColor`** follows light, dark, Increase Contrast and the accent by itself. Use it wherever SwiftUI takes a style.
- **`micaFont`** takes one of Apple's text styles and sets its size and weight in Google Sans Flex. It follows the text size and Bold Text settings by itself. `.body` on the root view covers everything without a style of its own.
- **A page title** stays in Apple's font when it comes from `navigationTitle`. From iOS 26, add `ToolbarItem(placement: .largeTitle) { Text("Today").micaFont(.largeTitle) }` to its toolbar.
- **`MicaAccent`** is a `String`, so `@AppStorage` can keep it, and `MicaAccent.allCases` lists the eight for a picker.
- **Where SwiftUI takes only a `Color`,** as `listRowSeparatorTint` does, read `@Environment(\.self) private var environment` and pass `Color(MicaColor.line.resolve(in: environment))`.

### Rules

- **The page is almost white or almost black**, and rows are one step darker or lighter than it.
- **Color stays small:** icons, dots and bars, not large areas.
- **One accent at a time.** An app starts with one of the eight [accents](theming.md#ready-made-accents), and people can change it in its settings. An app with workspaces can keep one for each.
- **Text on the accent is always the on-accent color.** Accents are light in dark mode, where white on them is hard to read.
- **Delete stays Apple's red** in menus and alerts.
- **Increase Contrast:** second text takes the text color, lines take the control color, and the accent takes `on-primary-container`.
- **Light and dark follow the device.** The app has no setting of its own.

## Text

- **Google Sans Flex, in Apple's text styles**, so text grows with the size people set. Never a size in points. [In your app](#in-your-app) has the code.
- **What the system draws stays in Apple's font:** the clock, menus, alerts, the keyboard, and probably the tab bar and segmented controls. Don't work around it.
- **Weights:** bold for page titles (`largeTitle`) and an open item's name (`title`), semibold for section titles (`title3`) and buttons (`headline`), regular for the rest: `body` for rows, `subheadline` for second lines, `footnote` for hints.
- **Capitals:** titles, buttons, menus and the names of settings capitalize each main word ("Mark as Done"). Messages and hints are normal sentences ("Couldn't save. Try again.").
- **Titles wrap** and are never cut. At the largest sizes, things side by side move under each other.

## Parts

Use Apple's part. If there is none, use one of ours. If a new one is needed, it goes on this page and has to suit any app.

- **Apple's as they are:** tab bar, toolbar, sheets, menus, alerts, search, swipe actions, pickers, text fields and pull to refresh.
- **Apple's in mica's colors:** buttons, inset grouped lists, switches and small capsule buttons as chips. A status circle is three SF Symbols (`circle`, `circle.lefthalf.filled`, `checkmark.circle.fill`), a bar split into parts is one stacked bar from Swift Charts, and a progress ring is a `Gauge`.
- **Ours:** a color tile (a white or dark symbol on a label color, in front of a name), a week strip (seven days, with a dot under a day that holds something) and a picker of the eight accents.
- **Icons are SF Symbols**, plain in bars and on color tiles in rows. One meaning has one symbol everywhere: `plus` New, `magnifyingglass` Search, `ellipsis` More, `gearshape` Settings, `checkmark` Done, `icloud.slash` Offline.
- **Sizes and corners are Apple's.** Your own spacing goes in steps of 4 points, and what people press is at least 44 by 44 (28 by 28 on a Mac).

## Where things go

- **Tab bar:** three to five places, one word each, and only places. On iPad and Mac it becomes a sidebar with the same places in the same order.
- **Top right of a main page:** Search, More, then New, which is filled with the accent. Leave out what the app doesn't need.
- **One filled button per screen.** The others are soft or plain.
- **Settings** open from More, and from the app's menu on a Mac.
- **An item** opens as a page of its own on iPhone, with each detail in a row. An empty value says what a press does ("Add Day").
- **A short form** is a sheet that opens halfway, with Close at the left and Save at the right. It asks before it throws away what was typed.
- **Actions on a row:** swipe for the two most common, hold for all of them. Each is also on the item's own page.
- **On a Mac,** every action is in the menu bar too, with the usual keys: ⌘N New, ⌘F Search, ⌘, Settings.
- **On Apple Watch,** show the two or three most useful things and scroll with the crown.

## Behavior

- **Undo is Apple's:** shake, a three-finger swipe or ⌘Z. Ask first only when undo can't work.
- **Empty pages** say what goes there and have the button that adds it, soft when New is on the page.
- **Trouble stays beside what failed,** says what still works, and offers "Try Again". Being offline is one quiet line under the title.
- **First loads** show gray rows in the shape of the real ones. Later ones change nothing until they finish.
- **Motion is Apple's default,** and fades with Reduce Motion. Finishing something, choosing a day and a failure each give Apple's matching tap; nothing else does.
- **Color never works alone:** a late item has a mark, a state has a word or a shape. VoiceOver reads a row as one sentence.

Before a screen is done, look at it in light, in dark, at the largest text size and with Increase Contrast on.

## What differs from the web

|                | On the web                           | In an Apple app                      |
| -------------- | ------------------------------------ | ------------------------------------ |
| Parts          | mica's components                    | SwiftUI's                            |
| Icons          | `Icon`, from Material Symbols        | SF Symbols                           |
| Page titles    | Regular                              | Bold                                 |
| Lists          | Each row is its own shape            | One rounded group with thin lines    |
| Case           | First word only                      | Each main word in titles and buttons |
| New            | In the header, or beside the tab bar | At the top right                     |
| Undo           | A toast                              | Shake, three fingers or ⌘Z           |
| Light and dark | The app can have a setting           | The device's                         |
| Delete         | mica's error red                     | Apple's red                          |
