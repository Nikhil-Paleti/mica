import 'dart:math';

import 'package:flutter/rendering.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';
import 'palette.dart';

/// How far something is.
enum MicaStatus { empty, half, done }

/// A circle that says how far something is, the web's `StatusIcon` in Flutter.
/// It grows with the text beside it.
class MicaStatusCircle extends StatelessWidget {
  const MicaStatusCircle(
    this.status, {
    super.key,
    this.label,
    this.ring,
    this.size,
    this.onTap,
    required this.semanticLabel,
  });

  final MicaStatus status;

  /// Its color. Without one it is gray when empty and the app's color after.
  final MicaLabel? label;

  /// The color of its ring until it is done, for something else that the circle
  /// can show, such as how urgent it is. The half inside keeps the other color.
  final Color? ring;

  /// Its width. Without one it is 18 on a computer and 22 on a phone or tablet.
  final double? size;

  /// Presses count a little outside the circle too, so it is easy to hit.
  final VoidCallback? onTap;

  /// What a screen reader says, such as "Done".
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final color = status == MicaStatus.empty
        ? (onComputer ? colors.onSurfaceVariant : colors.outline)
        : colors.primary;

    return _TouchArea(
      child: Semantics(
        label: semanticLabel,
        button: onTap != null,
        child: GestureDetector(
          behavior: HitTestBehavior.opaque,
          onTap: onTap,
          child: CustomPaint(
            size: Size.square(
              MediaQuery.textScalerOf(context)
                  .scale(size ?? (onComputer ? 18 : 22)),
            ),
            painter: _Painter(
              status,
              label?.color(context) ?? color,
              ring ?? label?.color(context) ?? color,
              label?.onColor(context) ?? colors.onPrimary,
            ),
          ),
        ),
      ),
    );
  }
}

class _Painter extends CustomPainter {
  const _Painter(this.status, this.color, this.ring, this.onColor);

  final MicaStatus status;
  final Color color, ring, onColor;

  @override
  void paint(Canvas canvas, Size size) {
    // The web's drawing, without the empty half unit around it.
    canvas.scale(size.width / 13);
    const center = Offset(6.5, 6.5);
    final fill = Paint()..color = color;
    final line = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1.5;

    if (status == MicaStatus.done) {
      canvas.drawCircle(center, 6.25, fill);
      canvas.drawPath(
        Path()
          ..moveTo(3.8, 6.7)
          ..relativeLineTo(1.9, 1.9)
          ..relativeLineTo(3.6, -3.9),
        line
          ..color = onColor
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );
      return;
    }
    canvas.drawCircle(center, 5.75, line..color = ring);
    if (status == MicaStatus.half) {
      final rect = Rect.fromCircle(center: center, radius: 4);
      canvas.drawArc(rect, -pi / 2, pi, true, fill);
    }
  }

  @override
  bool shouldRepaint(_Painter old) =>
      status != old.status ||
      color != old.color ||
      ring != old.ring ||
      onColor != old.onColor;
}

/// Takes presses a little outside its child, without making it larger.
class _TouchArea extends SingleChildRenderObjectWidget {
  const _TouchArea({super.child});

  @override
  RenderObject createRenderObject(BuildContext context) => _RenderTouchArea();
}

class _RenderTouchArea extends RenderProxyBox {
  @override
  bool hitTest(BoxHitTestResult result, {required Offset position}) =>
      (Offset.zero & size).inflate(13).contains(position) &&
      child!.hitTest(result, position: size.center(Offset.zero));
}
