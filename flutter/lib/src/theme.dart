import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';
import 'menu_option.dart';
import 'palette.dart';

/// Flutter's Material theme in an accent's colors, with mica's font, text sizes
/// and shapes.
extension MicaTheme on MicaAccent {
  /// For `MaterialApp.theme`.
  ThemeData get light => _theme(lightColors);

  /// For `MaterialApp.darkTheme`.
  ThemeData get dark => _theme(darkColors);
}

/// How much lighter a Mac app draws every weight, in the font's grade: it goes
/// down to -200, about 200 of weight, and leaves the widths as they are. macOS
/// thickens text and has no setting for it. A browser doesn't, on a Mac too.
const _macGrade = -120.0;

/// Google Sans Flex, drawn for the size it is used at. With no [weight], a style
/// in the [TextTheme] has Material's, which is the web's.
TextStyle _text(double size, double line, [FontWeight? weight]) => TextStyle(
  fontFamily: 'Google Sans Flex',
  package: 'mica',
  fontSize: size,
  height: line / size,
  fontWeight: weight,
  fontVariations: [
    FontVariation.opticalSize(size),
    if (!kIsWeb && defaultTargetPlatform == TargetPlatform.macOS)
      const FontVariation('GRAD', _macGrade),
  ],
  // A computer has Material's letter spacing, as the web does.
  letterSpacing: onComputer ? null : 0,
);

/// Google Sans Code, for code, IDs and patterns: `Text(id, style: micaCode)`. The
/// size, weight and color stay those of the text around it.
const micaCode = TextStyle(
  fontFamily: 'Google Sans Code',
  package: 'mica',
  letterSpacing: 0,
);

/// Only what differs from Flutter's defaults.
ThemeData _theme(ColorScheme colors) {
  // A computer has the website's text sizes and denser rows. A phone or tablet
  // has text a step larger and room for fingers.
  final computer = onComputer;
  final large = computer ? 16.0 : 17.0;
  final medium = computer ? 14.0 : 15.0;
  final line = computer ? 24.0 : 22.0;
  final text = TextTheme(
    displayLarge: _text(57, 64),
    displayMedium: _text(45, 52),
    displaySmall: _text(36, 44),
    headlineLarge: _text(32, 40),
    headlineMedium: _text(28, 36),
    headlineSmall: _text(24, 32),
    titleLarge: _text(22, 28),
    titleMedium: _text(large, line),
    titleSmall: _text(medium, 20),
    bodyLarge: _text(large, line),
    bodyMedium: _text(medium, 20),
    bodySmall: _text(12, 16),
    labelLarge: _text(medium, 20),
    labelMedium: _text(12, 16),
    labelSmall: _text(11, 16),
  );
  final second = colors.onSurfaceVariant;
  // The names of an app's places, in a phone's tabs and a window's strip.
  final place = _text(12, 16, FontWeight.w500);
  final current = place.copyWith(color: colors.onSurface);
  final other = place.copyWith(color: second);

  final pressed = colors.onSurface.withValues(alpha: 0.1);

  const round = BorderRadius.all(Radius.circular(16));
  // A menu's edge has the menu's own color. It lies over the rows, so it rounds
  // the outer corners of the first and the last one.
  RoundedRectangleBorder menuShape(double edge) => RoundedRectangleBorder(
    borderRadius: round,
    side: BorderSide(color: colors.surfaceContainerLow, width: edge),
  );
  const field = InputDecorationThemeData(
    border: OutlineInputBorder(borderRadius: round),
    contentPadding: EdgeInsets.symmetric(horizontal: 16, vertical: 17),
  );
  final menu = MenuStyle(
    backgroundColor: WidgetStatePropertyAll(colors.surfaceContainerLow),
    shape: WidgetStatePropertyAll(menuShape(4)),
    padding: const WidgetStatePropertyAll(EdgeInsets.all(4)),
  );

  return ThemeData(
    colorScheme: colors,
    textTheme: text,
    visualDensity: VisualDensity.standard,
    hoverColor: colors.onSurface.withValues(alpha: 0.08),
    focusColor: pressed,
    highlightColor: pressed,
    splashColor: pressed,
    inputDecorationTheme: field,
    menuTheme: MenuThemeData(style: menu),
    menuButtonTheme: MenuButtonThemeData(style: menuRow(colors)),
    dropdownMenuTheme: DropdownMenuThemeData(
      inputDecorationTheme: field,
      menuStyle: menu,
    ),
    popupMenuTheme: PopupMenuThemeData(
      color: colors.surfaceContainerLow,
      // Its rows have square corners, which would show past an edge of 4.
      shape: menuShape(5),
      menuPadding: const EdgeInsets.all(5),
    ),
    listTileTheme: ListTileThemeData(
      contentPadding: const EdgeInsetsDirectional.only(start: 16, end: 20),
      horizontalTitleGap: 12,
      minLeadingWidth: 0,
      minVerticalPadding: computer ? 7 : 9.5,
      minTileHeight: computer ? 40 : 56,
      // As high as the title's line, so a time or a count sits on the same line.
      leadingAndTrailingTextStyle: _text(medium, line).copyWith(color: second),
      selectedColor: colors.onSecondaryContainer,
      selectedTileColor: colors.secondaryContainer,
    ),
    floatingActionButtonTheme: FloatingActionButtonThemeData(
      elevation: 3,
      extendedTextStyle: _text(large, 22, FontWeight.w500),
    ),
    navigationBarTheme: NavigationBarThemeData(
      height: 64,
      indicatorShape: const _Pill(),
      labelTextStyle: WidgetStateProperty.resolveWith(
        (states) => states.contains(WidgetState.selected) ? current : other,
      ),
    ),
    navigationRailTheme: NavigationRailThemeData(
      selectedLabelTextStyle: current,
      unselectedLabelTextStyle: other,
    ),
    drawerTheme: const DrawerThemeData(
      width: 320,
      shape: RoundedRectangleBorder(),
      scrimColor: Color(0x80000000),
    ),
    // As the web's: none flash by while the pointer crosses a row's actions.
    tooltipTheme: const TooltipThemeData(
      waitDuration: Duration(milliseconds: 400),
    ),
    searchBarTheme: const SearchBarThemeData(
      elevation: WidgetStatePropertyAll(0),
      padding: WidgetStatePropertyAll(
        EdgeInsetsDirectional.only(start: 8, end: 4),
      ),
    ),
    // Material's newer slider and progress bar, which Flutter has behind a flag.
    // ignore: deprecated_member_use
    sliderTheme: const SliderThemeData(year2023: false),
    // ignore: deprecated_member_use
    progressIndicatorTheme: const ProgressIndicatorThemeData(year2023: false),
  );
}

/// The current tab's pill, 56 wide where Flutter's is always 64.
class _Pill extends StadiumBorder {
  const _Pill();

  @override
  bool get preferPaintInterior => false;

  @override
  Path getOuterPath(Rect rect, {TextDirection? textDirection}) =>
      super.getOuterPath(
        const EdgeInsets.symmetric(horizontal: 4).deflateRect(rect),
        textDirection: textDirection,
      );
}
