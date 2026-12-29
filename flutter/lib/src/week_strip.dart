import 'package:material_ui/material_ui.dart';

/// The seven days around [day], which is filled. The week starts where the
/// app's language starts it.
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
        children: [
          for (var i = 0; i < 7; i++)
            Expanded(
              child: _day(
                context,
                DateTime(day.year, day.month, day.day - before + i),
                i.compareTo(before),
              ),
            ),
        ],
      ),
    );
  }

  /// [order] is below 0 before the current day, 0 on it and above 0 after it.
  Widget _day(BuildContext context, DateTime date, int order) {
    final words = MaterialLocalizations.of(context);
    final text = TextTheme.of(context);
    final colors = ColorScheme.of(context);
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
        child: Column(
          spacing: 4,
          children: [
            Text(
              words.narrowWeekdays[date.weekday % 7],
              style: text.labelMedium!.copyWith(color: colors.onSurfaceVariant),
            ),
            CircleAvatar(
              radius: 18,
              backgroundColor: current ? colors.primary : Colors.transparent,
              child: Text(
                '${date.day}',
                style: text.bodyLarge!.copyWith(
                  fontSize: 18,
                  color: current ? colors.onPrimary : null,
                  fontWeight: current ? FontWeight.w600 : null,
                ),
              ),
            ),
            CircleAvatar(
              radius: 2.3,
              backgroundColor: !dot
                  ? Colors.transparent
                  : order < 0
                  ? colors.outline
                  : colors.primary,
            ),
          ],
        ),
      ),
    );
  }
}
