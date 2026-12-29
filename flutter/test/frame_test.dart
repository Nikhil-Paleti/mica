import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() {
  const logo = Key('logo');
  final pressed = <String>[];
  setUp(pressed.clear);

  Future<void> pump(
    WidgetTester tester,
    double width, {
    int? place = 0,
    double textScale = 1,
    TextDirection direction = TextDirection.ltr,
    double barInset = 0,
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
          logo: const SizedBox(key: logo),
          name: 'Garden',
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

  testWidgets('closing the menu hides only the menu', (tester) async {
    await pump(tester, 1200);
    final still = [
      menu,
      find.byKey(logo),
      find.text('Garden'),
      find.byType(SearchBar),
      find.byTooltip('Settings'),
      find.text('Beds'),
      find.text('Seeds'),
    ];
    final before = [for (final part in still) tester.getRect(part)];
    expect(tester.getTopLeft(page).dx, 318);
    expect(find.text('New'), findsOne);

    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect([for (final part in still) tester.getRect(part)], before);
    expect(tester.getTopLeft(page).dx, 84);
    expect(find.text('Inbox'), findsNothing);
    expect(find.text('New'), findsNothing);

    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(page).dx, 318);
    expect(find.text('Inbox'), findsOne);
  });

  testWidgets('the menu and the page slide together', (tester) async {
    await pump(tester, 1200);
    final item = find.text('Inbox');
    final gap = tester.getTopLeft(page).dx - tester.getTopLeft(item).dx;
    for (var i = 0; i < 2; i++) {
      await tester.tap(menu);
      await tester.pump();
      await tester.pump(const Duration(milliseconds: 60));
      final left = tester.getTopLeft(page).dx;
      expect(left, inExclusiveRange(84, 318));
      expect(left - tester.getTopLeft(item).dx, moreOrLessEquals(gap));
      await tester.pumpAndSettle();
    }

    tester.platformDispatcher.accessibilityFeaturesTestValue =
        const FakeAccessibilityFeatures(disableAnimations: true);
    addTearDown(tester.platformDispatcher.clearAccessibilityFeaturesTestValue);
    await tester.pump();
    await tester.tap(menu);
    await tester.pump();
    await tester.pump();
    expect(tester.getTopLeft(page).dx, 84);
  });

  testWidgets('the bar leaves room for a window\'s buttons', (tester) async {
    await pump(tester, 1200);
    final search = tester.getRect(find.byType(SearchBar));
    await pump(tester, 1200, barInset: 80);
    expect(tester.getRect(find.byType(SearchBar)), search);
    expect(tester.getTopLeft(find.byType(IconButton).first).dx, 92);

    await pump(tester, 400, barInset: 80);
    expect(tester.getTopLeft(find.byType(SearchBar)).dx, 96);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(tester.getTopLeft(find.byKey(logo)), const Offset(104, 22));
  });

  testWidgets('below 900 pixels the menu starts closed and slides over', (
    tester,
  ) async {
    await pump(tester, 800);
    final before = tester.getRect(page);
    expect(before.left, 84);
    expect(find.text('Inbox'), findsNothing);

    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(find.text('New'), findsOne);
    expect(tester.getRect(page), before);
    // The top bar and the strip stay in reach: the button closes it again.
    expect(find.text('Garden').hitTestable(), findsOne);
    await tester.tap(menu);
    await tester.pumpAndSettle();
    expect(find.text('Inbox'), findsNothing);

    await tester.tap(menu);
    await tester.pumpAndSettle();
    await tester.sendKeyEvent(LogicalKeyboardKey.escape);
    await tester.pumpAndSettle();
    expect(find.text('Inbox'), findsNothing);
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

  testWidgets('a page that only the menu has marks no place', (tester) async {
    for (final width in [1200.0, 400.0]) {
      await pump(tester, width, place: null);
      final style = DefaultTextStyle.of(tester.element(find.text('Beds')))
          .style;
      final text = tester.widget<Text>(find.text('Beds')).style ?? style;
      expect(text.fontWeight, FontWeight.w500);
    }
  });

  testWidgets('the keyboard reaches the menu button, then the menu', (
    tester,
  ) async {
    await pump(tester, 1200);
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
    expect(find.text('Inbox'), findsNothing);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    await tester.pumpAndSettle();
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
