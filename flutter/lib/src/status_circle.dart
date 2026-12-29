import 'package:flutter/rendering.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';
import 'palette.dart';

/// How far something is.
enum MicaStatus { empty, half, done }

/// A circle that says how far something is. It grows with the text beside it.
class MicaStatusCircle extends StatelessWidget {
  const MicaStatusCircle(
    this.status, {
    super.key,
    this.label,
    this.size,
    this.onTap,
    required this.semanticLabel,
  });

  final MicaStatus status;

  /// Its color. Without one it is gray when empty and the app's color after.
  final MicaLabel? label;

  /// Its width. Without one it is 18 on a computer and 22 on a phone or tablet.
  final double? size;

  /// Presses count a little outside the circle too, so it is easy to hit.
  final VoidCallback? onTap;

  /// What a screen reader says, such as "Done".
  final String semanticLabel;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final color = status == MicaStatus.empty ? colors.outline : colors.primary;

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
              label?.onColor(context) ?? colors.onPrimary,
            ),
          ),
        ),
      ),
    );
  }
}

class _Painter extends CustomPainter {
  const _Painter(this.status, this.color, this.onColor);

  final MicaStatus status;
  final Color color, onColor;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.scale(size.width / 22);
    const center = Offset(11, 11);
    final fill = Paint()..color = color;
    final line = Paint()
      ..color = color
      ..style = PaintingStyle.stroke
      ..strokeWidth = 2;

    if (status == MicaStatus.done) {
      canvas.drawCircle(center, 11, fill);
      canvas.drawPath(
        Path()
          ..moveTo(6.6, 11.4)
          ..lineTo(9.6, 14.4)
          ..lineTo(15.4, 7.8),
        line
          ..color = onColor
          ..strokeWidth = 1.9
          ..strokeCap = StrokeCap.round
          ..strokeJoin = StrokeJoin.round,
      );
      return;
    }
    canvas.drawCircle(center, 10, line);
    if (status == MicaStatus.half) {
      final rect = Rect.fromCircle(center: center, radius: 10);
      canvas.drawArc(rect, 1.5708, 3.1416, true, fill);
    }
  }

  @override
  bool shouldRepaint(_Painter old) =>
      status != old.status || color != old.color || onColor != old.onColor;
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
