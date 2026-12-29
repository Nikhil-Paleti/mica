import 'dart:math';

import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// A page in a `MicaFrame`'s menu. On a phone, and wherever the menu slides
/// over the page, pressing it closes the menu too.
///
/// It can have [children]: a line joins them to it, and an arrow at its end
/// opens and closes them. Those can have children too.
class MicaMenuItem extends StatefulWidget {
  const MicaMenuItem({
    super.key,
    required this.icon,
    required this.label,
    this.iconColor,
    this.count,
    this.selected = false,
    this.action,
    this.children = const [],
    this.expanded = false,
    this.onExpand,
    this.moreLabel = 'Show more',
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

  /// A button at the end, such as one that adds an item under this one.
  final IconButton? action;

  /// The items under this one. The first seven show, and a row with [moreLabel]
  /// opens the rest.
  final List<MicaMenuItem> children;

  /// Whether the [children] show. Your app keeps this, so it can remember it.
  final bool expanded;

  /// Called when the arrow is pressed. Without it there is no arrow.
  final VoidCallback? onExpand;

  final String moreLabel;

  final VoidCallback onTap;

  @override
  State<MicaMenuItem> createState() => _MicaMenuItemState();
}

class _MicaMenuItemState extends State<MicaMenuItem> {
  static const _few = 7;
  static const _height = 48.0;
  bool _all = false;

  @override
  Widget build(BuildContext context) {
    final MicaMenuItem(:children, :expanded, :onExpand) = widget;
    final nested =
        context.findAncestorWidgetOfExactType<MicaMenuItem>() != null;
    final words = MaterialLocalizations.of(context);
    final start = nested ? 8.0 : 16.0;
    // A selected item is never behind "Show more".
    final all =
        _all ||
        children.length <= _few ||
        children.skip(_few).any((item) => item.selected);

    Widget line(Widget child, {bool last = false}) => CustomPaint(
      painter: _Line(
        color: ColorScheme.of(context).outlineVariant,
        // Under the middle of the icon.
        x: start + _icon / 2,
        turn: last ? _height / 2 : null,
        direction: Directionality.of(context),
      ),
      child: Padding(
        padding: EdgeInsetsDirectional.only(start: start + 16),
        child: child,
      ),
    );

    return Padding(
      padding: EdgeInsets.symmetric(
        horizontal: context.isWide || nested ? 0 : 8,
      ),
      child: Column(
        children: [
          _row(
            icon: widget.icon,
            iconColor: widget.iconColor,
            label: widget.label,
            count: widget.count,
            selected: widget.selected,
            nested: nested,
            buttons: [
              ?widget.action,
              if (onExpand != null)
                MergeSemantics(
                  child: Semantics(
                    expanded: expanded,
                    child: IconButton(
                      onPressed: onExpand,
                      tooltip: expanded
                          ? words.expandedIconTapHint
                          : words.collapsedIconTapHint,
                      icon: AnimatedRotation(
                        turns: expanded ? 0.5 : 0,
                        duration: _still ? Duration.zero : Durations.short4,
                        child: const Icon(Icons.keyboard_arrow_down),
                      ),
                    ),
                  ),
                ),
            ],
            onTap: () {
              Scaffold.maybeOf(context)?.closeDrawer();
              widget.onTap();
            },
          ),
          _Fold(
            open: expanded,
            still: _still,
            child: Column(
              children: [
                for (final (i, item) in children.take(_few).indexed)
                  line(item, last: i == children.length - 1),
                if (!all)
                  line(
                    last: true,
                    _row(
                      icon: Icons.keyboard_arrow_down,
                      label: widget.moreLabel,
                      nested: true,
                      onTap: () => setState(() => _all = true),
                    ),
                  ),
                _Fold(
                  open: all,
                  still: _still,
                  child: Column(
                    children: [
                      for (var i = _few; i < children.length; i++)
                        line(children[i], last: i == children.length - 1),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  bool get _still => MediaQuery.disableAnimationsOf(context);
  double get _icon => onComputer ? 24 : 20;

  Widget _row({
    required IconData icon,
    required String label,
    required VoidCallback onTap,
    required bool nested,
    Color? iconColor,
    int? count,
    bool selected = false,
    List<Widget> buttons = const [],
  }) {
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final second = selected
        ? colors.onSecondaryContainer
        : colors.onSurfaceVariant;

    return ListTile(
      onTap: onTap,
      selected: selected,
      textColor: second,
      shape: const StadiumBorder(),
      minTileHeight: _height,
      minVerticalPadding: 0,
      contentPadding: EdgeInsetsDirectional.only(
        start: nested ? 8 : 16,
        end: buttons.isNotEmpty ? (onComputer ? 8 : 0) : (onComputer ? 16 : 20),
      ),
      horizontalTitleGap: onComputer ? 12 : 20,
      leading: Icon(icon, size: _icon, color: iconColor ?? second),
      titleTextStyle: text.labelLarge!.copyWith(
        fontSize: onComputer ? null : 16,
      ),
      title: Text(label, maxLines: 1, overflow: TextOverflow.ellipsis),
      leadingAndTrailingTextStyle: text.labelLarge!.copyWith(
        fontSize: 14,
        color: second,
      ),
      trailing: count == null && buttons.isEmpty
          ? null
          : IconButtonTheme(
              data: IconButtonThemeData(
                style: IconButton.styleFrom(
                  foregroundColor: second,
                  iconSize: 20,
                  fixedSize: Size.square(onComputer ? 40 : 48),
                  minimumSize: Size.zero,
                  padding: EdgeInsets.zero,
                  tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                ),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [if (count != null) Text('$count'), ...buttons],
              ),
            ),
    );
  }
}

/// Folds its child away, and leaves it out once closed.
class _Fold extends StatelessWidget {
  const _Fold({required this.open, required this.still, required this.child});

  final bool open, still;
  final Widget child;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder(
    tween: Tween(end: open ? 1.0 : 0.0),
    duration: still ? Duration.zero : Durations.short4,
    curve: Easing.standard,
    builder: (context, part, child) => part == 0
        ? const SizedBox()
        : ClipRect(
            child: Align(
              alignment: Alignment.topCenter,
              heightFactor: part,
              child: child,
            ),
          ),
    child: RepaintBoundary(child: child),
  );
}

/// The line from an item down past the ones under it. At the last one, [turn]
/// is how far down it curves in.
class _Line extends CustomPainter {
  const _Line({
    required this.color,
    required this.x,
    required this.turn,
    required this.direction,
  });

  final Color color;
  final double x;
  final double? turn;
  final TextDirection direction;

  @override
  void paint(Canvas canvas, Size size) {
    if (direction == TextDirection.rtl) {
      canvas
        ..translate(size.width, 0)
        ..scale(-1, 1);
    }
    final path = Path()..moveTo(x, 0);
    if (turn case final turn?) {
      path
        ..lineTo(x, turn - 8)
        ..arcTo(Rect.fromLTWH(x, turn - 16, 16, 16), pi, -pi / 2, false);
    } else {
      path.lineTo(x, size.height);
    }
    canvas.drawPath(
      path,
      Paint()
        ..color = color
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5,
    );
  }

  @override
  bool shouldRepaint(_Line old) =>
      color != old.color ||
      x != old.x ||
      turn != old.turn ||
      direction != old.direction;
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
                  style: TextTheme.of(context).titleMedium!
                      .copyWith(fontSize: 16),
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
