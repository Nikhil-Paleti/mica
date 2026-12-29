// Pictures of the example as a phone draws it. After a change that shows,
// look at the new ones: ./dev.sh flutter test --update-goldens
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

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

  Future<void> picture(WidgetTester tester, Size size, String name) async {
    tester.view
      ..physicalSize = size * 2
      ..devicePixelRatio = 2;
    // Tests draw shadows as thick black edges unless told otherwise.
    debugDisableShadows = false;
    await tester.pumpWidget(const ExampleApp());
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

  for (final brightness in Brightness.values) {
    testWidgets('a phone, ${brightness.name}', (tester) async {
      tester.view.padding = const FakeViewPadding(top: 116, bottom: 68);
      tester.platformDispatcher.platformBrightnessTestValue = brightness;
      await picture(tester, const Size(402, 874), brightness.name);
    }, variant: TargetPlatformVariant.only(TargetPlatform.iOS));
  }

  testWidgets('a phone with large text', (tester) async {
    tester.view.padding = const FakeViewPadding(top: 116, bottom: 68);
    tester.platformDispatcher.textScaleFactorTestValue = 1.8;
    await picture(tester, const Size(402, 874), 'large-text');
  }, variant: TargetPlatformVariant.only(TargetPlatform.iOS));

  testWidgets('a wide window', (tester) async {
    await picture(tester, const Size(1100, 760), 'wide');
  }, variant: TargetPlatformVariant.only(TargetPlatform.macOS));
}
