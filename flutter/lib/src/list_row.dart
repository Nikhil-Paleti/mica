import 'package:material_ui/material_ui.dart';

import 'palette.dart';

/// A list row with a shape of its own: put a [ListTile] in each. It works in a
/// [Column] and in a [ListView.builder].
class MicaListRow extends StatelessWidget {
  const MicaListRow({
    super.key,
    required this.index,
    required this.count,
    this.muted = false,
    required this.child,
  });

  /// The row's place in its group, from 0.
  final int index;

  /// How many rows the group has. Its first and last row are rounder outside.
  final int count;

  /// Fades the row's title, for something finished.
  final bool muted;

  final Widget child;

  @override
  Widget build(BuildContext context) {
    const large = Radius.circular(16);
    const small = Radius.circular(4);
    final colors = ColorScheme.of(context);
    final last = index == count - 1;

    return Padding(
      padding: EdgeInsets.only(bottom: last ? 0 : 2),
      child: Material(
        color: colors.onSurface.withValues(alpha: rowOpacity),
        borderRadius: BorderRadius.vertical(
          top: index == 0 ? large : small,
          bottom: last ? large : small,
        ),
        clipBehavior: Clip.antiAlias,
        child: ListTileTheme.merge(
          textColor: muted ? colors.onSurfaceVariant : null,
          child: child,
        ),
      ),
    );
  }
}
