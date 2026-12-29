import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// A page in a `MicaFrame`'s menu. On a phone, and wherever the menu slides
/// over the page, pressing it closes the menu too.
class MicaMenuItem extends StatelessWidget {
  const MicaMenuItem({
    super.key,
    required this.icon,
    required this.label,
    this.iconColor,
    this.count,
    this.selected = false,
    this.nested = false,
    this.expanded = false,
    this.onExpand,
    required this.onTap,
  });

  final IconData icon;
  final String label;

  /// For something with a color of its own, such as a `MicaLabel`'s.
  final Color? iconColor;

  /// Shown at the end, when there is something to count.
  final int? count;

  /// Whether this is the current page.
  final bool selected;

  /// Whether it belongs to the item above, which moves it in a little.
  final bool nested;

  /// Whether the items under this one show. It matters only with [onExpand].
  final bool expanded;

  /// Shows an arrow that opens and closes the items under this one.
  final VoidCallback? onExpand;

  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final words = MaterialLocalizations.of(context);
    final second = selected
        ? colors.onSecondaryContainer
        : colors.onSurfaceVariant;
    final height = onComputer ? 32.0 : 48.0;
    final text = TextTheme.of(context);
    final weight = selected ? FontWeight.w600 : null;

    return Padding(
      padding: EdgeInsets.symmetric(horizontal: context.isWide ? 0 : 8),
      child: Stack(
        alignment: AlignmentDirectional.centerStart,
        clipBehavior: Clip.none,
        children: [
          ListTile(
            onTap: () {
              Scaffold.maybeOf(context)?.closeDrawer();
              onTap();
            },
            selected: selected,
            shape: const StadiumBorder(),
            minTileHeight: height,
            minVerticalPadding: 0,
            contentPadding: EdgeInsetsDirectional.only(
              start: !nested ? 16 : (onComputer ? 26 : 32),
              end: onComputer ? 12 : 20,
            ),
            horizontalTitleGap: onComputer ? 16 : 20,
            leading: Icon(icon, size: 20, color: iconColor ?? second),
            titleTextStyle: onComputer
                ? text.bodyMedium!.copyWith(fontWeight: weight)
                : text.bodyLarge!.copyWith(fontSize: 16, fontWeight: weight),
            title: Text(label, maxLines: 1, overflow: TextOverflow.ellipsis),
            leadingAndTrailingTextStyle:
                (onComputer
                        ? text.bodySmall!
                        : text.bodyMedium!.copyWith(fontSize: 14))
                    .copyWith(fontWeight: weight, color: second),
            trailing: count == null ? null : Text('$count'),
          ),
          if (onExpand != null)
            PositionedDirectional(
              start: -3,
              child: IconButton(
                onPressed: onExpand,
                tooltip: expanded
                    ? words.expandedIconTapHint
                    : words.collapsedIconTapHint,
                iconSize: 20,
                style: IconButton.styleFrom(
                  fixedSize: Size(20, height),
                  minimumSize: Size.zero,
                  padding: EdgeInsets.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
                icon: Icon(
                  expanded ? Icons.arrow_drop_down : Icons.arrow_right,
                ),
              ),
            ),
        ],
      ),
    );
  }
}

/// A heading in a `MicaFrame`'s menu.
class MicaMenuHeading extends StatelessWidget {
  const MicaMenuHeading(this.title, {super.key, this.action});

  final String title;

  /// A button at the end, such as one that adds an item.
  final IconButton? action;

  @override
  Widget build(BuildContext context) {
    final wide = context.isWide;
    return Padding(
      padding: wide
          ? const EdgeInsets.only(top: 12)
          : const EdgeInsets.symmetric(horizontal: 8),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 48),
        child: Row(
          children: [
            const SizedBox(width: 16),
            Expanded(
              child: Semantics(
                header: true,
                child: Text(
                  title,
                  style: TextTheme.of(context).bodyLarge!
                      .copyWith(fontSize: 16, fontWeight: FontWeight.w500),
                ),
              ),
            ),
            if (action != null)
              SizedBox(width: 48, child: Center(child: action)),
          ],
        ),
      ),
    );
  }
}
