# Apple apps

Apps on iPhone, iPad and Mac use mica's Flutter package and Material's look, like every other app: see [Flutter apps](flutter.md).

Flutter doesn't run on Apple Watch. A Watch app is built with SwiftUI's own parts and takes its colors and font from mica's Swift package.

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

The Swift package has the web's own colors and font and nothing else. In Xcode, choose File > Add Package Dependencies, enter `https://github.com/Nikhil-Paleti/mica` and pick **Up to Next Minor Version**. It needs watchOS 10.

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
- **A page title** stays in Apple's font when it comes from `navigationTitle`.
- **`MicaAccent`** is a `String`, so `@AppStorage` can keep it, and `MicaAccent.allCases` lists the eight for a picker.
- **Where SwiftUI takes only a `Color`,** read `@Environment(\.self) private var environment` and pass `Color(MicaColor.line.resolve(in: environment))`.
