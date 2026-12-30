// A picture of the week strip under the pointer. After a change that shows,
// look at the new one: ./dev.sh flutter test --update-goldens
import 'dart:ui';

import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() {
  for (final brightness in Brightness.values) {
    final name = brightness.name;
    testWidgets('only the number lights up, $name', (tester) async {
      await tester.runAsync(
        (FontLoader(
          'packages/mica/Google Sans Flex',
        )..addFont(rootBundle.load('fonts/GoogleSansFlex.ttf'))).load,
      );
      addTearDown(tester.view.reset);
      tester.view
        ..physicalSize = const Size(1280, 140)
        ..devicePixelRatio = 2;
      final picked = <int>[];
      await tester.pumpWidget(
        MaterialApp(
          debugShowCheckedModeBanner: false,
          theme: brightness == .light
              ? MicaAccent.blue.light
              : MicaAccent.blue.dark,
          home: Scaffold(
            body: Center(
              child: MicaWeekStrip(
                day: DateTime(2026, 12, 29),
                hasDot: (_) => true,
                onSelected: (day) => picked.add(day.day),
              ),
            ),
          ),
        ),
      );
      // The letter and the dot can be pressed too.
      await tester.tapAt(tester.getCenter(find.text('W')));
      await tester.tapAt(
        tester.getCenter(find.text('30')) + const Offset(0, 13.5),
      );
      expect(picked, [30, 30]);
      await tester.pumpAndSettle();

      // The pointer is on Wednesday's letter, the keyboard on the current day.
      final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
      await mouse.addPointer(location: tester.getCenter(find.text('W')));
      for (var i = 0; i < 3; i++) {
        await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      }
      await tester.pumpAndSettle();
      await expectLater(
        find.byType(MaterialApp),
        matchesGoldenFile('week-$name.png'),
      );
    }, variant: TargetPlatformVariant.only(TargetPlatform.windows));
  }
}
