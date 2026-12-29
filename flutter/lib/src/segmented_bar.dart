import 'package:material_ui/material_ui.dart';

/// A bar split into parts, each with a length and a color.
class MicaSegmentedBar extends StatelessWidget {
  const MicaSegmentedBar(this.parts, {super.key, required this.semanticLabel});

  /// Lengths in any unit, such as minutes. They share the bar's width.
  final List<(int length, Color color)> parts;

  /// What a screen reader says, since it can't see the bar.
  final String semanticLabel;

  @override
  Widget build(BuildContext context) => Semantics(
    label: semanticLabel,
    child: Row(
      spacing: 3,
      children: [
        for (final (length, color) in parts)
          Expanded(
            flex: length,
            child: Container(
              height: 10,
              decoration: BoxDecoration(
                color: color,
                borderRadius: BorderRadius.circular(4),
              ),
            ),
          ),
      ],
    ),
  );
}
