// A picture of Flutter's own menus in mica's theme. After a change that shows,
// look at the new one: ./dev.sh flutter test --update-goldens
import 'package:flutter/gestures.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() {
  Future<void> pump(
    WidgetTester tester,
    List<Widget> children, {
    Brightness brightness = .light,
  }) => tester.pumpWidget(
    MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: brightness == .light
          ? MicaAccent.blue.light
          : MicaAccent.blue.dark,
      home: Scaffold(
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Row(
            spacing: 16,
            crossAxisAlignment: .start,
            children: [
              for (final child in children) SizedBox(width: 260, child: child),
            ],
          ),
        ),
      ),
    ),
  );

  Widget anchor(MenuController menu, List<Widget> children) => MenuAnchor(
    controller: menu,
    alignmentOffset: const Offset(0, 6),
    menuChildren: children,
    child: const Text('Menu'),
  );

  for (final brightness in Brightness.values) {
    final name = brightness.name;
    testWidgets('menus, $name', (tester) async {
      for (final (family, file) in [
        ('packages/mica/Google Sans Flex', 'fonts/GoogleSansFlex.ttf'),
        ('MaterialIcons', 'fonts/MaterialIcons-Regular.otf'),
      ]) {
        await tester.runAsync(
          (FontLoader(family)..addFont(rootBundle.load(file))).load,
        );
      }
      addTearDown(tester.view.reset);
      tester.view
        ..physicalSize = const Size(1720, 560)
        ..devicePixelRatio = 2;
      debugDisableShadows = false;
      final menus = [for (var i = 0; i < 3; i++) MenuController()];
      await pump(tester, [
        anchor(menus[0], [
          MenuItemButton(
            leadingIcon: const Icon(Icons.edit_outlined),
            onPressed: () {},
            child: const Text('Rename'),
          ),
          MenuItemButton(
            leadingIcon: const Icon(Icons.content_copy),
            shortcut: const SingleActivator(.keyD, control: true),
            onPressed: () {},
            child: const Text('Duplicate'),
          ),
          SubmenuButton(
            leadingIcon: const Icon(Icons.drive_file_move_outlined),
            menuChildren: [
              MenuItemButton(onPressed: () {}, child: const Text('Beds')),
            ],
            child: const Text('Move to'),
          ),
          const MenuItemButton(
            leadingIcon: Icon(Icons.delete_outline),
            child: Text('Delete'),
          ),
        ]),
        anchor(menus[1], [
          for (final (label, count, selected) in [
            ('Docs', '12', false),
            ('Slides', '4', true),
            ('Sheets', '7', false),
            ('Images', '31', true),
          ])
            MicaMenuOption(
              label: label,
              hint: count,
              selected: selected,
              closeOnActivate: false,
              onPressed: () {},
            ),
        ]),
        DropdownMenu(
          menuController: menus[2],
          expandedInsets: EdgeInsets.zero,
          initialSelection: 'Rain',
          dropdownMenuEntries: const [
            DropdownMenuEntry(value: 'Rain', label: 'Rain'),
            DropdownMenuEntry(value: 'Sun', label: 'Sun'),
          ],
        ),
      ], brightness: brightness);
      for (final menu in menus) {
        menu.open();
      }
      await tester.pumpAndSettle();
      final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
      await mouse.addPointer(location: tester.getCenter(find.text('Rename')));
      await tester.pumpAndSettle();
      await expectLater(
        find.byType(MaterialApp),
        matchesGoldenFile('menus-$name.png'),
      );
      debugDisableShadows = true;
    }, variant: TargetPlatformVariant.only(TargetPlatform.windows));
  }

  testWidgets('an option says whether it is chosen, and can keep the menu', (
    tester,
  ) async {
    final semantics = tester.ensureSemantics();
    final menu = MenuController();
    final picked = <String>[];
    await pump(tester, [
      anchor(menu, [
        MicaMenuOption(
          label: 'Docs',
          selected: true,
          closeOnActivate: false,
          onPressed: () => picked.add('Docs'),
        ),
        MicaMenuOption(
          label: 'Slides',
          selected: false,
          onPressed: () => picked.add('Slides'),
        ),
        const MicaMenuOption(label: 'Old', selected: false, onPressed: null),
      ]),
    ]);
    menu.open();
    await tester.pump();
    for (final (label, checked) in [('Docs', true), ('Slides', false)]) {
      expect(
        tester.getSemantics(find.text(label)),
        isSemantics(
          label: label,
          hasCheckedState: true,
          isChecked: checked,
          hasTapAction: true,
        ),
      );
    }
    await tester.tap(find.text('Old'));
    await tester.tap(find.text('Docs'));
    await tester.pumpAndSettle();
    expect(menu.isOpen, isTrue);
    await tester.tap(find.text('Slides'));
    await tester.pumpAndSettle();
    expect(menu.isOpen, isFalse);
    expect(picked, ['Docs', 'Slides']);
    semantics.dispose();
  });
}
