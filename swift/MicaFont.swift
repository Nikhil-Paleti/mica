import CoreText
import SwiftUI

extension View {
  /// Sets this view and everything in it in Google Sans Flex, in one of Apple's
  /// text styles. It has the style's size and weight, and follows the text size
  /// and Bold Text settings. Set `.body` once, on the app's root view.
  public func micaFont(_ style: Font.TextStyle) -> some View {
    modifier(MicaFont(style: style))
  }
}

private struct MicaFont: ViewModifier {
  let style: Font.TextStyle
  @Environment(\.legibilityWeight) private var legibilityWeight

  /// Adds the font files to the app, once, the first time one is used.
  private static let register: Void = {
    let files = Bundle.module.urls(forResourcesWithExtension: "ttf", subdirectory: "fonts")
    for file in files ?? [] {
      CTFontManagerRegisterFontsForURL(file as CFURL, .process, nil)
    }
  }()

  func body(content: Content) -> some View {
    _ = Self.register
    return content.font(.custom("GoogleSansFlex-\(weight)", size: size, relativeTo: style))
  }

  private var weight: String {
    let bold = legibilityWeight == .bold
    return switch style {
    case .largeTitle, .title, .title2: "Bold"
    case .title3, .headline: bold ? "Bold" : "SemiBold"
    default: bold ? "SemiBold" : "Regular"
    }
  }

  /// Apple's default size of each style, which SwiftUI then scales.
  private var size: CGFloat {
    #if os(macOS)
      let sizes: [CGFloat] = [26, 22, 17, 15, 13, 13, 12, 11, 10, 10, 10]
    #elseif os(watchOS)
      let sizes: [CGFloat] = [36, 34, 28, 19, 16, 16, 16, 15, 13, 15, 14]
    #else
      let sizes: [CGFloat] = [34, 28, 22, 20, 17, 17, 16, 15, 13, 12, 11]
    #endif
    let styles: [Font.TextStyle] = [
      .largeTitle, .title, .title2, .title3, .headline, .body,
      .callout, .subheadline, .footnote, .caption, .caption2,
    ]
    return sizes[styles.firstIndex(of: style) ?? 5]
  }
}
