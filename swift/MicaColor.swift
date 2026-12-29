import SwiftUI

/// mica's colors, by what they are for, as in
/// `.foregroundStyle(MicaColor.secondText)`. Each one follows light and dark,
/// Increase Contrast and the accent set with `micaAccent(_:)`.
public enum MicaColor: ShapeStyle, CaseIterable {
  /// The background of every page.
  case page
  /// List rows and cards.
  case row
  /// Sheets, a step lighter in dark.
  case sheet
  /// Titles, names and body text.
  case text
  /// Second lines, values and hints.
  case secondText
  /// The lines between rows.
  case line
  /// The filled button, links and the current tab.
  case accent
  /// Text and icons on `accent`.
  case onAccent
  /// The current sidebar row, or a chip with a value.
  case selection
  /// Text and icons on `selection`.
  case onSelection
  /// Switches that are on.
  case switchOn
  /// Empty circles and outlines. Not for text.
  case control
  /// Late, failed and urgent.
  case problem
  /// Labels: tiles, dots and bars for things people name.
  case red, orange, amber, green, teal, blue, purple, pink
  /// Text and icons on a label.
  case onRed, onOrange, onAmber, onGreen, onTeal, onBlue, onPurple, onPink

  public func resolve(in environment: EnvironmentValues) -> Color.Resolved {
    let accent = environment.micaAccent
    let color =
      switch (self, environment.colorSchemeContrast) {
      case (.accent, .increased): accent.strong
      case (.secondText, .increased): MicaColor.text.hex(accent)
      case (.line, .increased): MicaColor.control.hex(accent)
      default: hex(accent)
      }
    let rgb = environment.colorScheme == .dark ? color.dark : color.light
    return Color.Resolved(
      red: Float(rgb >> 16) / 255,
      green: Float(rgb >> 8 & 0xff) / 255,
      blue: Float(rgb & 0xff) / 255,
      opacity: self == .row ? MicaColor.rowOpacity : 1
    )
  }
}

extension View {
  /// Colors this view and everything in it with one of mica's accents. Set it
  /// once, on the app's root view.
  public func micaAccent(_ accent: MicaAccent) -> some View {
    tint(MicaColor.accent).environment(\.micaAccent, accent)
  }
}

private struct MicaAccentKey: EnvironmentKey {
  static let defaultValue = MicaAccent.blue
}

extension EnvironmentValues {
  /// The accent in use, set with `micaAccent(_:)`.
  public internal(set) var micaAccent: MicaAccent {
    get { self[MicaAccentKey.self] }
    set { self[MicaAccentKey.self] = newValue }
  }
}
