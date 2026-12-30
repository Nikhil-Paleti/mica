import 'package:material_ui/material_ui.dart';

import 'layout.dart';
import 'part_ink.dart';

/// The seven days around [day], which is filled. The week starts where the
/// app's language starts it. It fills a phone's width, and is 308 wide and
/// smaller in a wide window.
class MicaWeekStrip extends StatelessWidget {
  const MicaWeekStrip({
    super.key,
    required this.day,
    this.hasDot,
    this.onSelected,
  });

  /// The current day.
  final DateTime day;

  /// Whether another day has something on it, which shows as a dot: gray
  /// before [day], in the app's color after it.
  final bool Function(DateTime day)? hasDot;

  final ValueChanged<DateTime>? onSelected;

  @override
  Widget build(BuildContext context) {
    final words = MaterialLocalizations.of(context);
    final before = (day.weekday - words.firstDayOfWeekIndex) % 7;

    // As wide as the screen allows, so its text can only grow a little.
    return MediaQuery.withClampedTextScaling(
      maxScaleFactor: 1.3,
      child: Material(
        type: MaterialType.transparency,
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            for (final column in [
              for (var i = 0; i < 7; i++)
                _day(
                  context,
                  DateTime(day.year, day.month, day.day - before + i),
                  i.compareTo(before),
                ),
            ])
              context.isWide
                  ? SizedBox(width: 44, child: column)
                  : Expanded(child: column),
          ],
        ),
      ),
    );
  }

  /// [order] is below 0 before the current day, 0 on it and above 0 after it.
  Widget _day(BuildContext context, DateTime date, int order) {
    final words = MaterialLocalizations.of(context);
    final text = TextTheme.of(context);
    final colors = ColorScheme.of(context);
    final wide = context.isWide;
    final current = order == 0;
    final dot = !current && (hasDot?.call(date) ?? false);
    final circle = wide ? 28.0 : 36.0;
    final light = current ? colors.onPrimary : colors.onSurface;

    return Semantics(
      label: words.formatFullDate(date),
      selected: current,
      button: onSelected != null,
      excludeSemantics: true,
      onTap: onSelected == null ? null : () => onSelected!(date),
      child: PartInk(
        onTap: onSelected == null ? null : () => onSelected!(date),
        // The number's own circle, as in Material's date picker.
        part: (size) => Rect.fromLTWH(
          (size.width - circle) / 2,
          size.height - circle,
          circle,
          circle,
        ),
        customBorder: const CircleBorder(),
        overlayColor: WidgetStateProperty.resolveWith(
          (states) => light.withValues(
            alpha:
                states.contains(WidgetState.pressed) ||
                    states.contains(WidgetState.focused)
                ? 0.1
                : 0.08,
          ),
        ),
        // The dot hangs under the column, so it takes no height.
        child: Stack(
          alignment: Alignment.bottomCenter,
          clipBehavior: Clip.none,
          children: [
            Column(
              mainAxisSize: MainAxisSize.min,
              spacing: wide ? 0 : 4,
              children: [
                Text(
                  words.narrowWeekdays[date.weekday % 7],
                  style: text.labelMedium!.copyWith(
                    color: colors.onSurfaceVariant,
                  ),
                ),
                Ink(
                  width: circle,
                  height: circle,
                  decoration: ShapeDecoration(
                    shape: const CircleBorder(),
                    color: current ? colors.primary : null,
                  ),
                  child: Center(
                    child: Text(
                      '${date.day}',
                      textScaler: TextScaler.noScaling,
                      style: (wide ? text.bodyMedium : text.bodyLarge)!
                          .copyWith(
                            fontSize: wide ? 14 : 18,
                            color: current ? colors.onPrimary : null,
                          ),
                    ),
                  ),
                ),
              ],
            ),
            if (dot)
              Positioned(
                bottom: -4,
                child: CircleAvatar(
                  radius: 2,
                  backgroundColor: order < 0 ? colors.outline : colors.primary,
                ),
              ),
          ],
        ),
      ),
    );
  }
}
