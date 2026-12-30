import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// A list row, the web's `ListRow` in Flutter: put a [ListTile] in each. Each
/// row is a block of its own, 2 pixels from the next. Its corners open up under
/// the pointer, and more when it is pressed, focused or selected. It works in a
/// [Column] and in a [ListView.builder].
class MicaListRow extends StatefulWidget {
  const MicaListRow({
    super.key,
    required this.index,
    required this.count,
    this.muted = false,
    this.selected = false,
    required this.child,
  }) : _plain = false;

  /// A row with no fill until it is [selected], for a list to pick from, such as
  /// one with the picked item's page beside it. Its text starts 8 pixels
  /// further out than in a row with a fill.
  const MicaListRow.plain({
    super.key,
    this.muted = false,
    this.selected = false,
    required this.child,
  }) : index = 0,
       count = 1,
       _plain = true;

  /// The row's place in its group, from 0.
  final int index;

  /// How many rows the group has. Its first and last row are rounder outside.
  final int count;

  /// Makes the row's title gray, for something finished.
  final bool muted;

  /// Gives the row the accent's soft fill, for the row that is open or picked.
  /// Set the [ListTile]'s own `selected` too, and a screen reader says it.
  final bool selected;

  final Widget child;

  final bool _plain;

  @override
  State<MicaListRow> createState() => _MicaListRowState();
}

class _MicaListRowState extends State<MicaListRow> {
  bool _pointed = false;
  bool _focused = false;
  bool _pressed = false;

  void _press(bool pressed) => setState(() => _pressed = pressed);

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final wide = context.isWide;
    final last = widget.index == widget.count - 1;
    final selected = widget.selected;
    final second = selected
        ? colors.onSecondaryContainer
        : colors.onSurfaceVariant;
    final edge = widget._plain ? 8.0 : 16.0;
    const outer = Radius.circular(16);
    final inner = selected || _pressed || _focused
        ? outer
        : Radius.circular(_pointed ? 12 : 4);

    return Padding(
      padding: EdgeInsets.fromLTRB(edge, 0, edge, last ? 0 : 2),
      child: Material(
        // A window's rows are gray on white, a phone's are white on gray.
        color: selected
            ? colors.secondaryContainer
            : widget._plain
            ? Colors.transparent
            : (wide ? colors.surfaceContainer : colors.surfaceContainerLowest),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(
            top: widget.index == 0 ? outer : inner,
            bottom: last ? outer : inner,
          ),
        ),
        clipBehavior: Clip.antiAlias,
        child: Listener(
          onPointerDown: (event) =>
              _press(event.kind == PointerDeviceKind.mouse),
          onPointerUp: (_) => _press(false),
          onPointerCancel: (_) => _press(false),
          child: MouseRegion(
            onEnter: (_) => setState(() => _pointed = true),
            onExit: (_) => setState(() => _pointed = false),
            child: Focus(
              canRequestFocus: false,
              skipTraversal: true,
              onFocusChange: (focused) => setState(() => _focused = focused),
              child: _Active(
                active: _pointed || _focused,
                child: ListTileTheme.merge(
                  contentPadding: wide
                      ? const EdgeInsets.symmetric(horizontal: 16)
                      : const EdgeInsetsDirectional.only(start: 17, end: 16),
                  horizontalTitleGap: wide ? 12 : 17,
                  minTileHeight: wide ? 56 : 72,
                  minVerticalPadding: wide ? 14 : 15,
                  titleTextStyle: text.bodyLarge,
                  leadingAndTrailingTextStyle: text.bodyMedium!.copyWith(
                    color: second,
                  ),
                  textColor: widget.muted || selected ? second : null,
                  child: widget.child,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

/// Goes in a [ListTile]'s `trailing` in a [MicaListRow]. While the row is
/// under the pointer or has the keyboard's focus, its [actions] take the place
/// of [child].
class MicaRowActions extends StatelessWidget {
  const MicaRowActions({super.key, required this.actions, required this.child});

  /// Give each one a tooltip: a screen reader offers them by that name.
  final List<IconButton> actions;

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final row = context.dependOnInheritedWidgetOfExactType<_Active>();
    if (row == null || !row.active) {
      return Semantics(
        customSemanticsActions: {
          for (final IconButton(:tooltip, :onPressed) in actions)
            if (tooltip != null && onPressed != null)
              CustomSemanticsAction(label: tooltip): onPressed,
        },
        child: child,
      );
    }
    // The last icon, not the space around it, ends where the text did.
    final ltr = Directionality.of(context) == TextDirection.ltr;
    return Transform.translate(
      offset: Offset(ltr ? 10 : -10, 0),
      child: IconButtonTheme(
        data: IconButtonThemeData(
          style: IconButton.styleFrom(
            foregroundColor: ColorScheme.of(context).onSurfaceVariant,
            fixedSize: const Size(40, 36),
            minimumSize: Size.zero,
            padding: EdgeInsets.zero,
            iconSize: 20,
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
          ),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: actions),
      ),
    );
  }
}

class _Active extends InheritedWidget {
  const _Active({required this.active, required super.child});

  final bool active;

  @override
  bool updateShouldNotify(_Active old) => active != old.active;
}
