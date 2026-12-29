import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

Future<void> pump(WidgetTester tester, Widget child) => tester.pumpWidget(
  MaterialApp(
    theme: MicaAccent.blue.light,
    home: Scaffold(body: child),
  ),
);

void main() {
  testWidgets('a finished row\'s title fades', (tester) async {
    await pump(
      tester,
      const Column(
        children: [
          MicaListRow(
            index: 0,
            count: 2,
            child: ListTile(title: Text('To do')),
          ),
          MicaListRow(
            index: 1,
            count: 2,
            muted: true,
            child: ListTile(title: Text('Finished')),
          ),
        ],
      ),
    );
    Color? color(String text) =>
        DefaultTextStyle.of(tester.element(find.text(text))).style.color;
    final colors = MicaAccent.blue.light.colorScheme;
    expect(color('To do'), colors.onSurface);
    expect(color('Finished'), colors.onSurfaceVariant);
  });

  testWidgets('a circle takes a press beside it, not the row\'s', (
    tester,
  ) async {
    final pressed = <String>[];
    await pump(
      tester,
      ListTile(
        onTap: () => pressed.add('row'),
        leading: MicaStatusCircle(
          MicaStatus.empty,
          semanticLabel: 'To do',
          onTap: () => pressed.add('circle'),
        ),
        title: const Text('Water the plants'),
      ),
    );
    final circle = tester.getRect(find.byType(MicaStatusCircle));
    await tester.tapAt(circle.center);
    await tester.tapAt(circle.bottomCenter + const Offset(0, 5));
    await tester.tap(find.text('Water the plants'));
    expect(pressed, ['circle', 'circle', 'row']);
    expect(find.bySemanticsLabel('To do'), findsOne);
  });

  testWidgets('a week goes from Sunday over the new year', (tester) async {
    final asked = <int>[];
    DateTime? picked;
    await pump(
      tester,
      MicaWeekStrip(
        day: DateTime(2026, 12, 29),
        hasDot: (day) {
          asked.add(day.day);
          return false;
        },
        onSelected: (day) => picked = day,
      ),
    );
    // The current day is filled, so it has no dot to ask for.
    expect(asked, [27, 28, 30, 31, 1, 2]);
    await tester.tap(find.text('2'));
    expect(picked, DateTime(2027, 1, 2));
  });

  testWidgets('a bar\'s parts share its width by length', (tester) async {
    await pump(
      tester,
      const SizedBox(
        width: 303,
        child: MicaSegmentedBar([
          (1, Colors.red),
          (2, Colors.blue),
        ], semanticLabel: 'A third'),
      ),
    );
    final parts = find.descendant(
      of: find.byType(MicaSegmentedBar),
      matching: find.byType(Container),
    );
    expect(tester.getSize(parts.first).width, 100);
    expect(tester.getSize(parts.last).width, 200);
  });
}
