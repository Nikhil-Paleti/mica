import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// A row of a pop-up menu, as the web's: a rounded block with one highlight for
/// the pointer and the keys. A [chosen] one has the accent's soft fill.
ButtonStyle menuRow(
  ColorScheme colors, {
  bool chosen = false,
  double minWidth = 64,
}) {
  final fill = chosen ? colors.secondaryContainer : Colors.transparent;
  final text = chosen ? colors.onSecondaryContainer : colors.onSurface;
  WidgetStateProperty<Color> unlessDisabled(Color color) =>
      WidgetStateProperty.resolveWith(
        (states) => states.contains(WidgetState.disabled)
            ? colors.onSurface.withValues(alpha: 0.38)
            : color,
      );

  return ButtonStyle(
    minimumSize: WidgetStatePropertyAll(Size(minWidth, onComputer ? 44 : 48)),
    shape: WidgetStatePropertyAll(
      RoundedRectangleBorder(borderRadius: .circular(chosen ? 12 : 4)),
    ),
    iconSize: const WidgetStatePropertyAll(20),
    foregroundColor: unlessDisabled(text),
    iconColor: unlessDisabled(chosen ? text : colors.onSurfaceVariant),
    // Flutter gives the row under the pointer the focus as well, and would draw
    // a highlight for each.
    backgroundColor: WidgetStateProperty.resolveWith(
      (states) =>
          !states.contains(WidgetState.disabled) &&
              (states.contains(WidgetState.hovered) ||
                  states.contains(WidgetState.focused))
          ? Color.alphaBlend(text.withValues(alpha: 0.08), fill)
          : fill,
    ),
    overlayColor: WidgetStateProperty.resolveWith(
      (states) => states.contains(WidgetState.pressed)
          ? text.withValues(alpha: 0.1)
          : Colors.transparent,
    ),
  );
}

/// A row of a `MenuAnchor`'s menu that can be chosen: it has a check and the
/// accent's soft fill. The others keep the check's space, so the names line up.
class MicaMenuOption extends StatelessWidget {
  const MicaMenuOption({
    super.key,
    required this.label,
    required this.selected,
    this.icon,
    this.hint,
    this.closeOnActivate = true,
    required this.onPressed,
  });

  final String label;

  final bool selected;

  /// Shown between the check and the label.
  final Widget? icon;

  /// A few quiet words or a count at the end.
  final String? hint;

  /// Whether pressing it closes the menu. Pass false where several can be
  /// chosen.
  final bool closeOnActivate;

  /// Without it the row is disabled.
  final VoidCallback? onPressed;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final check = Semantics(
      checked: selected,
      child: selected
          ? const Icon(Icons.check)
          : const SizedBox.square(dimension: 20),
    );
    return MergeSemantics(
      child: MenuItemButton(
        // With the menu's edges, as wide as the web's narrowest menu.
        style: menuRow(colors, chosen: selected, minWidth: 212),
        closeOnActivate: closeOnActivate,
        onPressed: onPressed,
        leadingIcon: icon == null
            ? check
            : Row(spacing: 12, mainAxisSize: .min, children: [check, icon!]),
        trailingIcon: hint == null
            ? null
            : Text(
                hint!,
                style: TextStyle(
                  color: selected || onPressed == null
                      ? null
                      : colors.onSurfaceVariant,
                  fontFeatures: const [.tabularFigures()],
                ),
              ),
        child: Text(label),
      ),
    );
  }
}
