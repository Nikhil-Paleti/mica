import 'package:flutter/semantics.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// A list row: put a [ListTile] in each. In a wide window the rows are lines
/// with a hairline under each. On a phone each row is a block of its own, 8
/// pixels from the screen's edges. It works in a [Column] and in a
/// [ListView.builder].
class MicaListRow extends StatefulWidget {
  const MicaListRow({
    super.key,
    required this.index,
    required this.count,
    this.muted = false,
    required this.child,
  });

  /// The row's place in its group, from 0.
  final int index;

  /// How many rows the group has. Its first and last block are rounder outside.
  final int count;

  /// Makes the row's title lighter, for something finished.
  final bool muted;

  final Widget child;

  @override
  State<MicaListRow> createState() => _MicaListRowState();
}

class _MicaListRowState extends State<MicaListRow> {
  bool _pointed = false;
  bool _focused = false;

  @override
  Widget build(BuildContext context) {
    const large = Radius.circular(16);
    const small = Radius.circular(4);
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final wide = context.isWide;
    final last = widget.index == widget.count - 1;
    final title = wide ? text.titleSmall : text.titleMedium;

    return Padding(
      padding: wide
          ? EdgeInsets.zero
          : EdgeInsets.fromLTRB(8, 0, 8, last ? 0 : 2),
      child: Material(
        color: colors.surfaceContainerLowest,
        shape: wide
            ? Border(bottom: BorderSide(color: colors.surfaceContainerHigh))
            : RoundedRectangleBorder(
                borderRadius: BorderRadius.vertical(
                  top: widget.index == 0 ? large : small,
                  bottom: last ? large : small,
                ),
              ),
        clipBehavior: wide ? Clip.none : Clip.antiAlias,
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
                    ? const EdgeInsetsDirectional.only(start: 17, end: 24)
                    : const EdgeInsetsDirectional.only(start: 25, end: 16),
                horizontalTitleGap: wide ? 12 : 17,
                titleTextStyle: widget.muted
                    ? title!.copyWith(fontWeight: FontWeight.w400)
                    : title,
                leadingAndTrailingTextStyle: text.bodyMedium!.copyWith(
                  color: colors.onSurfaceVariant,
                ),
                textColor: widget.muted ? colors.onSurfaceVariant : null,
                child: widget.child,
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
