import 'package:material_ui/material_ui.dart';

import 'layout.dart';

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

    return Semantics(
      label: words.formatFullDate(date),
      selected: current,
      button: onSelected != null,
      excludeSemantics: true,
      onTap: onSelected == null ? null : () => onSelected!(date),
      child: InkResponse(
        onTap: onSelected == null ? null : () => onSelected!(date),
        // The dot hangs under the column, so it takes no height.
        child: Stack(
          alignment: Alignment.bottomCenter,
          clipBehavior: Clip.none,
          children: [
            Column(
              children: [
                Text(
                  words.narrowWeekdays[date.weekday % 7],
                  style: text.labelMedium!.copyWith(
                    color: colors.onSurfaceVariant,
                  ),
                ),
                CircleAvatar(
                  radius: wide ? 14 : 18,
                  backgroundColor: current
                      ? colors.primary
                      : Colors.transparent,
                  child: Text(
                    '${date.day}',
                    style: (wide ? text.bodyMedium : text.bodyLarge)!.copyWith(
                      fontSize: wide ? 14 : 18,
                      color: current ? colors.onPrimary : null,
                      fontWeight: current ? FontWeight.w600 : null,
                    ),
                  ),
                ),
              ],
            ),
            if (dot)
              Positioned(
                bottom: wide ? -3 : -4,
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
