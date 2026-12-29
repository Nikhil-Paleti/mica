import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';

/// Tells what is in a wide window's menu how open the menu is. It never builds
/// the menu again: what changes with it listens to [open] or [slide].
class MenuScope extends InheritedWidget {
  const MenuScope({
    super.key,
    required this.open,
    required this.slide,
    required this.close,
    required super.child,
  });

  final ValueListenable<bool> open;

  /// From 0, only icons, to 1.
  final Animation<double> slide;

  /// Closes the menu if it is over the page.
  final VoidCallback close;

  static MenuScope? of(BuildContext context) =>
      context.dependOnInheritedWidgetOfExactType();

  @override
  bool updateShouldNotify(MenuScope old) => false;
}

/// Keeps the keyboard and a screen reader away from what a closed menu hides.
class OnlyOpen extends StatelessWidget {
  const OnlyOpen({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) {
    final menu = MenuScope.of(context);
    return menu == null
        ? child
        : ValueListenableBuilder(
            valueListenable: menu.open,
            builder: (context, open, child) => ExcludeFocus(
              excluding: !open,
              child: ExcludeSemantics(excluding: !open, child: child),
            ),
            child: child,
          );
  }
}

/// Shows an icon's name beside a closed menu. It is around the icon alone,
/// because a [Tooltip] builds its child again when it is turned on or off.
class IconTooltip extends StatelessWidget {
  const IconTooltip(this.name, {super.key, required this.child});

  final String name;
  final Widget child;

  @override
  Widget build(BuildContext context) => ValueListenableBuilder(
    valueListenable: MenuScope.of(context)!.open,
    builder: (context, open, child) =>
        TooltipVisibility(visible: !open, child: child!),
    child: Tooltip(
      message: name,
      excludeFromSemantics: true,
      positionDelegate: (place) {
        final away = place.targetSize.width / 2 + 20;
        return Offset(
          Directionality.of(context) == TextDirection.ltr
              ? place.target.dx + away
              : place.target.dx - away - place.tooltipSize.width,
          place.target.dy - place.tooltipSize.height / 2,
        );
      },
      child: child,
    ),
  );
}

/// Cuts a button or a row down to the 56 pixels around its icon as the menu
/// closes. Only drawing changes, so it costs no layout.
class ShrinkToIcon extends StatelessWidget {
  const ShrinkToIcon({super.key, required this.radius, required this.child});

  final double radius;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final slide = MenuScope.of(context)?.slide;
    return slide == null
        ? child
        : ClipRRect(
            clipper: _Clip(slide, radius, Directionality.of(context)),
            // A row's fill is drawn on the nearest Material: this one is cut too.
            child: Material(type: MaterialType.transparency, child: child),
          );
  }
}

class _Clip extends CustomClipper<RRect> {
  const _Clip(this.slide, this.radius, this.direction) : super(reclip: slide);

  final Animation<double> slide;
  final double radius;
  final TextDirection direction;

  @override
  RRect getClip(Size size) {
    final width = 56 + (size.width - 56) * slide.value;
    return RRect.fromRectAndRadius(
      Rect.fromLTWH(
        direction == TextDirection.ltr ? 0 : size.width - width,
        0,
        width,
        size.height,
      ),
      Radius.circular(radius),
    );
  }

  @override
  bool shouldReclip(_Clip old) => old.direction != direction;
}
