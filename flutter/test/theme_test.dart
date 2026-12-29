// What Flutter apps have in common with the web: tokens.css is the source.
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

final css = File('../src/tokens.css').readAsStringSync();

Future<BuildContext> pump(WidgetTester tester, Brightness brightness) async {
  await tester.pumpWidget(
    MaterialApp(
      theme: ThemeData(brightness: brightness),
      home: const SizedBox(),
    ),
  );
  return tester.element(find.byType(SizedBox));
}

void main() {
  testWidgets('labels follow light and dark', (tester) async {
    final light = MicaLabel.green.color(await pump(tester, Brightness.light));
    await tester.pumpAndSettle();
    final context = await pump(tester, Brightness.dark);
    await tester.pumpAndSettle();
    final dark = MicaLabel.green.color(context);
    String hex(Color c) => c.toARGB32().toRadixString(16).substring(2);
    expect(
      css,
      contains('--mica-label-green: light-dark(#${hex(light)}, #${hex(dark)})'),
    );
  });
}
