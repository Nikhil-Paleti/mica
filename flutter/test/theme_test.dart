// What Flutter apps have in common with the web: tokens.css is the source.
import 'dart:io';
import 'dart:ui';

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

final css = File('../src/tokens.css').readAsStringSync();
double px(String token) => double.parse(
  RegExp('--mica-$token: (-?[\\d.]+)px;').firstMatch(css)!.group(1)!,
);

Future<BuildContext> pump(WidgetTester tester, ThemeData theme) async {
  await tester.pumpWidget(MaterialApp(theme: theme, home: const SizedBox()));
  return tester.element(find.byType(SizedBox));
}

/// How wide a line of text is, and how much of it is covered.
Future<(double, double)> _ink(BuildContext context, FontWeight weight) async {
  final painter = TextPainter(
    text: TextSpan(
      text: 'Send the parcel back',
      style: TextTheme.of(context).bodyMedium!
          .copyWith(fontWeight: weight, color: Colors.black),
    ),
    textDirection: TextDirection.ltr,
  )..layout();
  final recorder = PictureRecorder();
  painter.paint(Canvas(recorder)..scale(8), Offset.zero);
  final image = await recorder.endRecording().toImage(1600, 160);
  final bytes = (await image.toByteData())!.buffer.asUint8List();
  var ink = 0.0;
  for (var i = 3; i < bytes.length; i += 4) {
    ink += bytes[i];
  }
  final width = painter.width;
  painter.dispose();
  image.dispose();
  return (width, ink);
}

void main() {
  testWidgets(
    'text has the web\'s sizes and weights, and on a phone its reading text '
    'is one step larger',
    (tester) async {
      final text = TextTheme.of(await pump(tester, MicaAccent.blue.light));
      final phone = defaultTargetPlatform == TargetPlatform.iOS;
      final larger = phone ? 1 : 0;
      final styles = {
        'display-large': (text.displayLarge, 0),
        'display-medium': (text.displayMedium, 0),
        'display-small': (text.displaySmall, 0),
        'headline-large': (text.headlineLarge, 0),
        'headline-medium': (text.headlineMedium, 0),
        'headline-small': (text.headlineSmall, 0),
        'title-large': (text.titleLarge, 0),
        'title-medium': (text.titleMedium, larger),
        'title-small': (text.titleSmall, larger),
        'body-large': (text.bodyLarge, larger),
        'body-medium': (text.bodyMedium, larger),
        'body-small': (text.bodySmall, 0),
        'label-large': (text.labelLarge, larger),
        'label-medium': (text.labelMedium, 0),
        'label-small': (text.labelSmall, 0),
      };
      for (final MapEntry(key: name, value: (style, more)) in styles.entries) {
        final web = RegExp('--mica-type-$name: (\\d+) (\\d+)px / (\\d+)px')
            .firstMatch(css)!;
        final [weight, size, line] = [
          for (var i = 1; i < 4; i++) double.parse(web.group(i)!),
        ];
        expect(style!.fontWeight!.value, weight, reason: name);
        expect(style.fontSize, size + more, reason: name);
        if (!phone) {
          expect(style.height! * size, closeTo(line, 0.01), reason: name);
        }
        expect(style.letterSpacing, phone ? 0 : px('tracking-$name'));
        expect(style.fontFamily, 'packages/mica/Google Sans Flex');
      }
    },
    variant: TargetPlatformVariant({TargetPlatform.iOS, TargetPlatform.macOS}),
  );

  testWidgets('a Mac app draws text lighter, in the same widths', (
    tester,
  ) async {
    await (FontLoader(
      'packages/mica/Google Sans Flex',
    )..addFont(rootBundle.load('fonts/GoogleSansFlex.ttf'))).load();
    // Every weight, an app's own bold too.
    Future<List<(double, double)>> measure() async {
      final context = await pump(tester, MicaAccent.blue.light);
      return [
        for (final weight in [
          FontWeight.w400,
          FontWeight.w500,
          FontWeight.w700,
        ])
          await tester.runAsync(() => _ink(context, weight)) ?? (0, 0),
      ];
    }

    final mac = await measure();
    debugDefaultTargetPlatformOverride = TargetPlatform.windows;
    final other = await measure();
    debugDefaultTargetPlatformOverride = TargetPlatform.macOS;
    for (final (i, (width, ink)) in mac.indexed) {
      expect(width, other[i].$1);
      expect(ink / other[i].$2, inInclusiveRange(0.7, 0.95));
    }
  }, variant: TargetPlatformVariant.only(TargetPlatform.macOS));

  testWidgets('code keeps the size, weight and color of the text around it', (
    tester,
  ) async {
    await tester.runAsync(
      (FontLoader(
        'packages/mica/Google Sans Code',
      )..addFont(rootBundle.load('fonts/GoogleSansCode.ttf'))).load,
    );
    final context = await pump(tester, MicaAccent.blue.light);
    final around = TextTheme.of(context).titleMedium!;
    final style = around.merge(micaCode);
    expect(
      (style.fontSize, style.fontWeight, style.color),
      (around.fontSize, around.fontWeight, around.color),
    );
    // Every letter is as wide, which only the real font gives.
    double width(String text) {
      final painter = TextPainter(
        text: TextSpan(text: text, style: style),
        textDirection: TextDirection.ltr,
      )..layout();
      addTearDown(painter.dispose);
      return painter.width;
    }

    expect(width('iiii'), closeTo(4 * 0.6 * style.fontSize!, 0.01));
    expect(width('WWWW'), width('iiii'));
    expect(width('ŁŁŁŁ'), width('iiii'));
  });

  test('corners and the tab bar have the web\'s sizes', () {
    final theme = MicaAccent.blue.light;
    final large = BorderRadius.circular(px('shape-large'));
    final field = theme.inputDecorationTheme.border! as OutlineInputBorder;
    final menu = theme.popupMenuTheme.shape! as RoundedRectangleBorder;
    expect(field.borderRadius, large);
    expect(menu.borderRadius, large);
    expect(theme.navigationBarTheme.height, px('tab-bar-height'));
  });

  testWidgets('labels follow light and dark', (tester) async {
    final light = MicaLabel.green.color(
      await pump(tester, MicaAccent.blue.light),
    );
    await tester.pumpAndSettle();
    final context = await pump(tester, MicaAccent.blue.dark);
    await tester.pumpAndSettle();
    final dark = MicaLabel.green.color(context);
    String hex(Color c) => c.toARGB32().toRadixString(16).substring(2);
    expect(
      css,
      contains('--mica-label-green: light-dark(#${hex(light)}, #${hex(dark)})'),
    );
  });

  testWidgets('rows are rounder at both ends of a group', (tester) async {
    await tester.pumpWidget(
      MaterialApp(
        theme: MicaAccent.blue.light,
        home: Column(
          children: [
            for (var i = 0; i < 3; i++)
              MicaListRow(index: i, count: 3, child: Text('$i')),
          ],
        ),
      ),
    );
    final large = Radius.circular(px('shape-large'));
    final small = Radius.circular(px('shape-extra-small'));
    BorderRadiusGeometry corners(int i) {
      final row = tester.widget<Material>(
        find.ancestor(of: find.text('$i'), matching: find.byType(Material)),
      );
      return (row.shape! as RoundedRectangleBorder).borderRadius;
    }

    expect(corners(0), BorderRadius.vertical(top: large, bottom: small));
    expect(corners(1), BorderRadius.all(small));
    expect(corners(2), BorderRadius.vertical(top: small, bottom: large));
  });
}
