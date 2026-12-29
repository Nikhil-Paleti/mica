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
}
