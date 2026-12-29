// Pictures of the example as a phone draws it. After a change that shows,
// look at the new ones: ./dev.sh flutter test --update-goldens
import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';

import '../example/main.dart';

void main() {
  // Tests draw every letter as a box until the real fonts are loaded.
  setUpAll(() async {
    for (final (family, file) in [
      ('packages/mica/Google Sans Flex', 'fonts/GoogleSansFlex.ttf'),
      ('MaterialIcons', 'fonts/MaterialIcons-Regular.otf'),
    ]) {
      await (FontLoader(family)..addFont(rootBundle.load(file))).load();
    }
  });

  Future<void> picture(
    WidgetTester tester,
    Size size,
    String name, {
    IconData? press,
    String? point,
  }) async {
    tester.view
      ..physicalSize = size * 2
      ..devicePixelRatio = 2;
    // Tests draw shadows as thick black edges unless told otherwise.
    debugDisableShadows = false;
    await tester.pumpWidget(const ExampleApp());
    if (press != null) {
      await tester.tap(find.byIcon(press));
      await tester.pumpAndSettle();
    }
    if (point != null) {
      final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
      await mouse.addPointer(
        location: tester.getCenter(find.textContaining(point)),
      );
      await tester.pumpAndSettle();
    }
    await expectLater(
      find.byType(ExampleApp),
      matchesGoldenFile('today-$name.png'),
    );
    debugDisableShadows = true;
  }

  tearDown(() {
    final test = TestWidgetsFlutterBinding.instance;
    test.platformDispatcher
      ..clearAllTestValues()
      ..views.first.reset();
  });

  final phone = TargetPlatformVariant.only(TargetPlatform.iOS);
  // Not a Mac, whose text is lighter to make up for macOS.
  final computer = TargetPlatformVariant.only(TargetPlatform.windows);
  const small = Size(402, 874), large = Size(1538, 920);

  void onPhone(WidgetTester tester) =>
      tester.view.padding = const FakeViewPadding(top: 116, bottom: 68);

  for (final brightness in Brightness.values) {
    final name = brightness.name;

    testWidgets('a phone, $name', (tester) async {
      onPhone(tester);
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      await picture(tester, small, name);
    }, variant: phone);

    testWidgets('a phone\'s menu, $name', (tester) async {
      onPhone(tester);
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      await picture(tester, small, 'menu-$name', press: Icons.menu);
    }, variant: phone);

    testWidgets('a wide window, $name', (tester) async {
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      await picture(tester, large, 'wide-$name');
    }, variant: computer);

    testWidgets('a wide window with its menu closed, $name', (tester) async {
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      await picture(tester, large, 'wide-closed-$name', press: Icons.menu);
    }, variant: computer);
  }

  testWidgets('a row under the pointer', (tester) async {
    await picture(tester, large, 'pointed', point: 'Read chapter 4');
  }, variant: computer);

  testWidgets('a phone with large text', (tester) async {
    onPhone(tester);
    tester.platformDispatcher.textScaleFactorTestValue = 1.8;
    await picture(tester, small, 'large-text');
  }, variant: phone);

  testWidgets('a middle window with its menu over the page', (tester) async {
    await picture(tester, const Size(800, 700), 'middle', press: Icons.menu);
  }, variant: computer);
}
