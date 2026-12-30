import 'dart:ui';

import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() {
  const logo = Key('logo');
  final frame = GlobalKey<MicaFrameState>();
  final pressed = <String>[];
  final changes = <bool>[];
  setUp(() {
    pressed.clear();
    changes.clear();
  });

  Future<void> pump(
    WidgetTester tester,
    double width, {
    int? place = 0,
    double textScale = 1,
    TextDirection direction = TextDirection.ltr,
    double barInset = 0,
    bool open = true,
    String name = 'Garden',
    List<MicaMenuItem> under = const [],
  }) async {
    tester.view
      ..physicalSize = Size(width, 700)
      ..devicePixelRatio = 1;
    addTearDown(tester.view.reset);
    await tester.pumpWidget(
      MaterialApp(
        theme: MicaAccent.blue.light,
        builder: (context, child) => MediaQuery(
          data: MediaQuery.of(context)
              .copyWith(textScaler: TextScaler.linear(textScale)),
          child: Directionality(textDirection: direction, child: child!),
        ),
        home: MicaFrame(
          key: frame,
          initiallyOpen: open,
          onMenuChanged: changes.add,
          logo: const SizedBox(key: logo),
          name: name,
          search: (leading, trailing) => SearchBar(
            hintText: 'Search',
            leading: leading,
            trailing: trailing,
          ),
          actions: [
            IconButton(
              tooltip: 'Settings',
              onPressed: () => pressed.add('settings'),
              icon: const Icon(Icons.settings_outlined),
            ),
          ],
          places: const [
            NavigationDestination(icon: Icon(Icons.today), label: 'Beds'),
            NavigationDestination(icon: Icon(Icons.repeat), label: 'Seeds'),
          ],
          place: place,
          onPlace: (i) => pressed.add('place $i'),
          action: FloatingActionButton.extended(
            onPressed: () => pressed.add('new'),
            icon: const Icon(Icons.add),
            label: const Text('New'),
          ),
          menu: [
            MicaMenuItem(
              icon: Icons.inbox,
              label: 'Inbox',
              count: 3,
              selected: place == null,
              onTap: () => pressed.add('inbox'),
            ),
            const Divider(),
            const MicaMenuHeading('Rooms'),
            MicaMenuItem(
              icon: Icons.home_outlined,
              label: 'Kitchen',
              onExpand: () => pressed.add('expand'),
              onTap: () => pressed.add('kitchen'),
              expanded: under.isNotEmpty,
              children: under,
            ),
          ],
          barInset: barInset,
          child: const TextField(key: Key('page')),
        ),
      ),
    );
  }

  final menu = find.byIcon(Icons.menu);
  final page = find.byKey(const Key('page'));

  testWidgets('a closed menu has its names under its icons', (tester) async {
    await pump(tester, 1200);
    final inbox = find.byIcon(Icons.inbox);
    final icons = [menu, find.byIcon(Icons.add), inbox];
    icons.add(find.byIcon(Icons.home_outlined));
    List<Rect> still() => [
      for (final part in [
        menu,
        find.byKey(logo),
        find.text('Garden'),
        find.byType(SearchBar),
        find.byTooltip('Settings'),
        find.byIcon(Icons.add),
      ])
        tester.getRect(part),
    ];
    void expectInLine() {
      for (final icon in icons) {
        expect(tester.getCenter(icon).dx, 40);
      }
    }

    final before = still();
    final top = tester.getCenter(inbox).dy;
    expect(tester.getTopLeft(page).dx, 256);
    expect(tester.getTopLeft(find.byType(SearchBar)).dx, 256);
    expectInLine();

    await tester.tap(menu);
    await tester.pump();
    await tester.pump(const Duration(milliseconds: 60));
    expect(tester.getTopLeft(page).dx, inExclusiveRange(80, 256));
    expectInLine();
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(page).dx, 80);
    expectInLine();
    expect(still(), before);
    final name = find.text('Inbox', findRichText: true).last;
    expect(tester.getCenter(name), Offset(40, top - 24 + 48));
    expect(find.text('Inbox').hitTestable(), findsNothing);
    expect(find.byTooltip('Expand').hitTestable(), findsNothing);
    expect(changes, [false]);

    // An icon and the name under it both work.
    await tester.tap(find.byIcon(Icons.add));
    await tester.tap(inbox);
    await tester.tap(name);
    expect(pressed, ['new', 'inbox', 'inbox']);

    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await tester.pump();
    await tester.tap(menu);
    await tester.pump();
    expect(tester.getTopLeft(page).dx, 256);
    expect(changes, [false, true]);
  });

  testWidgets('a closed menu shows nothing of the items under an item', (
    tester,
  ) async {
    final semantics = tester.ensureSemantics();
    await pump(
      tester,
      1200,
      under: [
        MicaMenuItem(
          icon: Icons.flatware,
          label: 'Drawer',
          selected: true,
          onTap: () {},
        ),
      ],
    );
    final kitchen = find.byIcon(Icons.home_outlined);
    expect(tester.getSemantics(kitchen), isSemantics(isSelected: false));
    // It is lit up under the pointer too.
    final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
    await mouse.addPointer(location: tester.getCenter(find.text('Drawer')));
    await tester.pumpAndSettle();
    frame.currentState!.toggleMenu();
    await tester.pumpAndSettle();

    final colors = MicaAccent.blue.light.colorScheme;
    final view = tester.binding.renderViews.first;
    final row = tester.getCenter(kitchen).dy;
    await tester.runAsync(() async {
      final picture = await (view.debugLayer! as OffsetLayer).toImage(
        const Rect.fromLTWH(0, 0, 80, 700),
      );
      final pixels = (await picture.toByteData())!;
      Color at(int x, int y) {
        final rgba = pixels.getUint32((y * 80 + x) * 4);
        return Color(rgba >> 8 | (rgba & 0xff) << 24);
      }

      for (var y = row.round() + 48; y < 700; y++) {
        for (var x = 0; x < 80; x++) {
          expect(at(x, y), colors.surfaceContainerLow, reason: '$x, $y');
        }
      }
      // The item above them is the current one now.
      expect(at(16, row.round()), colors.secondaryContainer);
      picture.dispose();
    });
    expect(tester.getSemantics(kitchen), isSemantics(isSelected: true));
    semantics.dispose();
  });

  testWidgets('an app can open the menu, and remember it', (tester) async {
    await pump(tester, 1200, open: false);
    expect(tester.getTopLeft(page).dx, 80);
    frame.currentState!.toggleMenu();
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(page).dx, 256);
    expect(changes, [true]);

    await pump(tester, 400);
    frame.currentState!.toggleMenu();
    await tester.pumpAndSettle();
    expect(find.text('Inbox').hitTestable(), findsOne);
    expect(changes, [true]);
  });

  testWidgets('the bar leaves room for a window\'s buttons', (tester) async {
    await pump(tester, 1200, name: 'Ivy', barInset: 80);
    expect(tester.getTopLeft(find.byType(IconButton).first).dx, 80);
    expect(tester.getTopLeft(find.byType(SearchBar)).dx, 256);
    // A longer name still fits.
    await pump(tester, 1200, barInset: 80);
    expect(tester.getTopLeft(find.byType(SearchBar)).dx, greaterThan(256));
    expect(tester.getSize(find.text('Garden')).width, 6 * 22);

    await pump(tester, 400, barInset: 80);
    expect(tester.getTopLeft(find.byType(SearchBar)).dx, 96);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.byKey(logo)), const Offset(104, 22));
  });

  testWidgets('below 900 pixels the menu starts as icons and opens over', (
    tester,
  ) async {
    await pump(tester, 800);
    final before = tester.getRect(page);
    final inbox = find.text('Inbox').hitTestable();
    expect(before.left, 80);

    // The button, Escape, a press outside and a page all close it.
    for (final close in [
      () => tester.tap(menu),
      () => tester.sendKeyEvent(LogicalKeyboardKey.escape),
      () => tester.tapAt(const Offset(600, 400)),
      () => tester.tap(inbox),
    ]) {
      expect(inbox, findsNothing);
      await tester.tap(menu);
      await tester.pumpAndSettle();
      expect(inbox, findsOne);
      expect(tester.getRect(page), before);
      await close();
      await tester.pumpAndSettle();
    }
    expect(inbox, findsNothing);
    expect(pressed, ['inbox']);
    expect(changes, isEmpty);
  });

  testWidgets('a phone has tabs, and a menu that closes on a press', (
    tester,
  ) async {
    await pump(tester, 400);
    expect(find.byType(NavigationBar), findsOne);
    expect(find.byKey(logo), findsNothing);
    await tester.tap(find.text('Seeds'));
    await tester.tap(find.text('New'));
    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(find.byKey(logo), findsOne);
    await tester.tap(find.byTooltip('Expand'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Inbox'));
    await tester.pumpAndSettle();
    expect(pressed, ['place 1', 'new', 'expand', 'inbox']);
    expect(find.text('Inbox'), findsNothing);
  });

  testWidgets('the page keeps its state when the layout changes', (
    tester,
  ) async {
    await pump(tester, 1200);
    await tester.enterText(page, 'half a sentence');
    for (final width in [800.0, 400.0, 1200.0]) {
      await pump(tester, width);
      await tester.pumpAndSettle();
      expect(find.text('half a sentence'), findsOne);
    }
  });

  testWidgets('a page that only the menu has marks no tab', (tester) async {
    await pump(tester, 400, place: null);
    final style = tester.widget<Text>(find.text('Beds')).style;
    expect(style!.fontWeight, FontWeight.w500);
  });

  testWidgets('the keyboard reaches the menu button, then the menu', (
    tester,
  ) async {
    await pump(tester, 1200);
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(changes, [false]);
    for (var i = 0; i < 20 && pressed.isEmpty; i++) {
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
      final focus = FocusManager.instance.primaryFocus!.context!;
      if (focus.findAncestorWidgetOfExactType<MicaMenuItem>() != null) {
        await tester.sendKeyEvent(LogicalKeyboardKey.enter);
      }
    }
    expect(pressed, ['inbox']);
  });

  testWidgets('a screen reader hears each part and what is current', (
    tester,
  ) async {
    final semantics = tester.ensureSemantics();
    await pump(tester, 1200, place: null);
    expect(
      tester.getSemantics(find.text('Inbox')),
      isSemantics(
        label: 'Inbox\n3',
        isButton: true,
        isSelected: true,
        hasTapAction: true,
      ),
    );
    expect(
      tester.getSemantics(find.text('Rooms')),
      isSemantics(label: 'Rooms', isHeader: true),
    );
    expect(
      tester.getSemantics(menu),
      isSemantics(tooltip: 'Close', isExpanded: true, isButton: true),
    );

    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(
      tester.getSemantics(find.byIcon(Icons.home_outlined)),
      isSemantics(label: 'Kitchen', isButton: true, hasTapAction: true),
    );
    expect(find.semantics.byLabel('Rooms'), findsNothing);
    semantics.dispose();
  });

  testWidgets('large text and right-to-left fit', (tester) async {
    for (final direction in TextDirection.values) {
      for (final width in [1200.0, 700.0, 360.0]) {
        await pump(tester, width, textScale: 2, direction: direction);
        await tester.pumpAndSettle();
        if (width < 900) await tester.tap(menu);
        await tester.pumpAndSettle();
        expect(tester.takeException(), isNull);
        expect(find.text('Inbox'), findsOne);
        await tester.pumpWidget(const SizedBox());
      }
    }
  });

  testWidgets('a menu item folds the ones under it', (tester) async {
    final semantics = tester.ensureSemantics();
    var open = true;
    var selected = -1;
    Future<void> pumpItem() => tester.pumpWidget(
      MaterialApp(
        theme: MicaAccent.blue.light,
        home: Scaffold(
          body: StatefulBuilder(
            builder: (context, setState) => ListView(
              children: [
                MicaMenuItem(
                  icon: Icons.home_outlined,
                  label: 'House',
                  action: IconButton(
                    tooltip: 'Add',
                    onPressed: () => pressed.add('add'),
                    icon: const Icon(Icons.add),
                  ),
                  expanded: open,
                  onExpand: () => setState(() => open = !open),
                  onTap: () => pressed.add('house'),
                  children: [
                    for (var i = 1; i < 10; i++)
                      MicaMenuItem(
                        icon: Icons.bed_outlined,
                        label: 'Room $i',
                        selected: i == selected,
                        onTap: () => pressed.add('room $i'),
                      ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );

    await pumpItem();
    expect(find.textContaining('Room'), findsNWidgets(7));
    await tester.tap(find.text('Show more'));
    await tester.pumpAndSettle();
    expect(find.textContaining('Room'), findsNWidgets(9));
    expect(find.text('Show more'), findsNothing);

    // Each part does only its own work, and the keyboard reaches them all.
    await tester.tap(find.text('House'));
    await tester.tap(find.byTooltip('Add'));
    await tester.tap(find.text('Room 9'));
    expect(pressed, ['house', 'add', 'room 9']);
    expect(open, isTrue);
    for (final _ in ['House', 'Add', 'the arrow']) {
      await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    }
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(find.textContaining('Room'), findsNothing);
    expect(
      tester.getSemantics(find.byTooltip('Expand')),
      isSemantics(hasExpandedState: true, isExpanded: false, isButton: true),
    );

    // The current page always shows.
    await tester.pumpWidget(const SizedBox());
    open = true;
    selected = 9;
    await pumpItem();
    await tester.pumpAndSettle();
    expect(find.text('Room 9'), findsOne);
    semantics.dispose();
  });
}
