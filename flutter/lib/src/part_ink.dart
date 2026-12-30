import 'package:material_ui/material_ui.dart';

/// Is pressed anywhere on [child], and lights up only in a [part] of it.
class PartInk extends InkResponse {
  const PartInk({
    super.key,
    required this.part,
    super.onTap,
    super.customBorder,
    super.overlayColor,
    super.excludeFromSemantics,
    super.child,
  }) : super(containedInkWell: true, highlightShape: BoxShape.rectangle);

  final Rect Function(Size size) part;

  @override
  RectCallback getRectCallback(RenderBox referenceBox) =>
      () => part(referenceBox.size);
}
