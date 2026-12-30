import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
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

  testWidgets('rows are higher on a phone', (tester) async {
    addTearDown(tester.view.reset);
    for (final (width, left, height) in [
      (800.0, 16.0, 56.0),
      (400.0, 16.0, 72.0),
    ]) {
      tester.view
        ..physicalSize = Size(width, 600)
        ..devicePixelRatio = 1;
      await pump(
        tester,
        const Align(
          alignment: Alignment.topLeft,
          child: MicaListRow(
            index: 0,
            count: 1,
            child: ListTile(title: Text('Seeds')),
          ),
        ),
      );
      final row = tester.getRect(find.byType(ListTile));
      expect((row.left, row.right), (left, width - left));
      expect(row.height, height);
    }
  }, variant: TargetPlatformVariant.only(TargetPlatform.macOS));

  testWidgets('a row opens its corners as the web\'s does', (tester) async {
    Future<void> row({bool selected = false}) => pump(
      tester,
      MicaListRow(
        index: 1,
        count: 3,
        selected: selected,
        child: ListTile(onTap: () {}, title: const Text('Seeds')),
      ),
    );
    void expectCorners(double radius) {
      final material = find.ancestor(
        of: find.byType(ListTile),
        matching: find.byType(Material),
      );
      expect(
        tester.widget<Material>(material.first).shape,
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(radius)),
      );
    }

    await row();
    expectCorners(4);
    final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
    await mouse.addPointer(location: tester.getCenter(find.text('Seeds')));
    await tester.pump();
    expectCorners(12);
    await mouse.down(tester.getCenter(find.text('Seeds')));
    await tester.pump();
    expectCorners(16);
    await mouse.up();
    await mouse.removePointer();
    await tester.pump();
    expectCorners(4);
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    expectCorners(16);
    FocusManager.instance.primaryFocus!.unfocus();
    await tester.pump();
    expectCorners(4);
    await row(selected: true);
    expectCorners(16);
  });

  testWidgets('a plain row has a fill only when it is selected', (
    tester,
  ) async {
    final colors = MicaAccent.blue.light.colorScheme;
    for (final (selected, fill, text) in [
      (false, Colors.transparent, colors.onSurface),
      (true, colors.secondaryContainer, colors.onSecondaryContainer),
    ]) {
      await pump(
        tester,
        Align(
          alignment: Alignment.topLeft,
          child: MicaListRow.plain(
            selected: selected,
            child: ListTile(
              selected: selected,
              onTap: () {},
              title: const Text('Seeds'),
            ),
          ),
        ),
      );
      await tester.pumpAndSettle();
      final title = find.text('Seeds');
      final row = find
          .ancestor(of: title, matching: find.byType(Material))
          .first;
      final material = tester.widget<Material>(row);
      expect(material.color, fill);
      expect(
        material.shape,
        RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      );
      expect(DefaultTextStyle.of(tester.element(title)).style.color, text);
      expect(tester.getRect(row), const Rect.fromLTRB(8, 0, 792, 56));
      expect(tester.getTopLeft(title).dx, 24);
    }
  }, variant: TargetPlatformVariant.only(TargetPlatform.macOS));

  testWidgets('a row\'s actions show under the pointer and with the keyboard', (
    tester,
  ) async {
    final semantics = tester.ensureSemantics();
    final pressed = <String>[];
    await pump(
      tester,
      MicaListRow(
        index: 0,
        count: 1,
        child: ListTile(
          onTap: () => pressed.add('row'),
          title: const Text('Water the plants'),
          trailing: MicaRowActions(
            actions: [
              IconButton(
                tooltip: 'Archive',
                onPressed: () => pressed.add('archive'),
                icon: const Icon(Icons.archive_outlined),
              ),
            ],
            child: const Text('9 AM'),
          ),
        ),
      ),
    );
    final archive = find.byIcon(Icons.archive_outlined);
    expect(find.text('9 AM'), findsOne);
    expect(archive, findsNothing);
    // Without either, a screen reader still offers them.
    expect(
      tester.getSemantics(find.text('9 AM')),
      isSemantics(
        customActions: [const CustomSemanticsAction(label: 'Archive')],
      ),
    );

    final mouse = await tester.createGesture(kind: PointerDeviceKind.mouse);
    await mouse.addPointer(location: tester.getCenter(find.byType(ListTile)));
    await tester.pump();
    expect(find.text('9 AM'), findsNothing);
    await mouse.moveTo(tester.getCenter(archive));
    await tester.pump(const Duration(milliseconds: 300));
    expect(find.text('Archive'), findsNothing);
    await tester.pump(const Duration(milliseconds: 100));
    expect(find.text('Archive'), findsOne);
    await tester.tap(archive);
    await mouse.removePointer();
    await tester.pump();
    expect(archive, findsNothing);

    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.pump();
    expect(archive, findsOne);
    await tester.sendKeyEvent(LogicalKeyboardKey.tab);
    await tester.sendKeyEvent(LogicalKeyboardKey.enter);
    expect(pressed, ['archive', 'archive']);
    semantics.dispose();
  });

  testWidgets(
    'a circle is smaller on a computer',
    (tester) async {
      await pump(
        tester,
        const Center(
          child: MicaStatusCircle(MicaStatus.empty, semanticLabel: ''),
        ),
      );
      final computer = defaultTargetPlatform == TargetPlatform.macOS;
      expect(
        tester.getSize(find.byType(MicaStatusCircle)).width,
        computer ? 18 : 22,
      );
    },
    variant: TargetPlatformVariant({TargetPlatform.iOS, TargetPlatform.macOS}),
  );

  testWidgets('a circle\'s ring can have a color of its own until it is done', (
    tester,
  ) async {
    const red = Color(0xffba1a1a);
    for (final (status, half, ring) in [
      (MicaStatus.empty, false, true),
      (MicaStatus.half, true, true),
      (MicaStatus.done, false, false),
    ]) {
      await pump(
        tester,
        MicaStatusCircle(
          status,
          label: MicaLabel.amber,
          ring: red,
          semanticLabel: 'Urgent',
        ),
      );
      final circle = find.byType(MicaStatusCircle);
      final color = MicaLabel.amber.color(tester.element(circle));
      expect(circle, paints..circle(color: ring ? red : color));
      if (half) expect(circle, paints..arc(color: color));
    }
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
