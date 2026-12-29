import 'package:material_ui/material_ui.dart';
import 'package:mica/mica.dart';

void main() => runApp(const ExampleApp());

class ExampleApp extends StatelessWidget {
  const ExampleApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    theme: MicaAccent.blue.light,
    darkTheme: MicaAccent.blue.dark,
    home: const TodayPage(),
  );
}

const _tabs = [
  (Icons.event_available_outlined, 'Today'),
  (Icons.calendar_today_outlined, 'Calendar'),
  (Icons.grid_view_outlined, 'Lists'),
  (Icons.published_with_changes, 'Routines'),
];

/// Tabs under the page on a phone, and beside it in a wide window.
class TodayPage extends StatelessWidget {
  const TodayPage({super.key});

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 640;
    final add = FloatingActionButton.extended(
      onPressed: () {},
      icon: const Icon(Icons.add),
      label: const Text('New'),
    );

    if (wide) {
      return Scaffold(
        body: Row(
          children: [
            NavigationRail(
              selectedIndex: 0,
              labelType: NavigationRailLabelType.all,
              minWidth: 120,
              leading: Padding(
                padding: const EdgeInsets.symmetric(vertical: 12),
                child: add,
              ),
              destinations: [
                for (final (icon, name) in _tabs)
                  NavigationRailDestination(
                    icon: Icon(icon),
                    label: Text(name),
                    padding: const EdgeInsets.only(bottom: 8),
                  ),
              ],
            ),
            Expanded(
              child: SafeArea(
                minimum: const EdgeInsets.only(top: 20),
                child: Center(
                  child: ConstrainedBox(
                    constraints: const BoxConstraints(maxWidth: 720),
                    child: const _Today(),
                  ),
                ),
              ),
            ),
          ],
        ),
      );
    }

    return Scaffold(
      body: const SafeArea(bottom: false, child: _Today()),
      floatingActionButton: add,
      bottomNavigationBar: MediaQuery(
        // Keeps the outer tabs away from the screen's round corners.
        data: MediaQuery.of(context).copyWith(
          padding: MediaQuery.paddingOf(context)
              .copyWith(left: 16, right: 16, top: 0),
        ),
        child: NavigationBar(
          destinations: [
            for (final (icon, name) in _tabs)
              NavigationDestination(icon: Icon(icon), label: name),
          ],
        ),
      ),
    );
  }
}

class _Today extends StatelessWidget {
  const _Today();

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final second = text.bodyMedium!.copyWith(color: colors.onSurfaceVariant);
    const inset = EdgeInsets.symmetric(horizontal: 12);

    return ListView(
      padding: const EdgeInsets.fromLTRB(8, 0, 8, 88),
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 8),
          child: SearchBar(
            hintText: 'Search',
            leading: const Padding(
              padding: EdgeInsets.only(left: 8, right: 6),
              child: Icon(Icons.search),
            ),
            trailing: [
              IconButton(
                tooltip: 'More',
                onPressed: () {},
                icon: const Icon(Icons.more_horiz),
              ),
            ],
          ),
        ),
        const SizedBox(height: 11),
        Padding(
          padding: inset,
          child: _Ends(
            Text('Today', style: text.headlineLarge),
            Padding(
              padding: const EdgeInsets.only(bottom: 5),
              child: Text('Tuesday, December 29', style: second),
            ),
          ),
        ),
        const SizedBox(height: 11),
        MicaWeekStrip(
          day: DateTime(2026, 12, 29),
          hasDot: (day) => day.day != 1,
          onSelected: (_) {},
        ),
        const SizedBox(height: 20),
        Padding(
          padding: inset,
          child: _Ends(
            Text('3 h 15 min left', style: text.titleSmall),
            Text('45 min done', style: second),
          ),
        ),
        const SizedBox(height: 6),
        Padding(
          padding: inset,
          child: MicaSegmentedBar([
            (45, colors.outline),
            (30, MicaLabel.blue.color(context)),
            (60, MicaLabel.green.color(context)),
            (45, MicaLabel.purple.color(context)),
            (60, MicaLabel.green.color(context)),
          ], semanticLabel: '45 minutes of 4 hours done'),
        ),
        const SizedBox(height: 3),
        _Heading('Late', action: 'Move to Today'),
        _Group([
          _Item(
            'Return the library books',
            'Errands, since Monday',
            '30 min',
            MicaLabel.blue,
            mark: colors.error,
          ),
        ]),
        const _Heading('Planned'),
        _Group([
          const _Item(
            'Clean the garage',
            'Home',
            '1 h',
            MicaLabel.green,
            status: MicaStatus.half,
          ),
          const _Item(
            'Practice the piano',
            'Music',
            '45 min',
            MicaLabel.purple,
          ),
          _Item(
            'Plan the garden',
            'Home',
            '1 h',
            MicaLabel.green,
            mark: MicaLabel.amber.color(context),
          ),
          const _Item(
            'Pick up the cake',
            'Errands',
            '45 min',
            MicaLabel.blue,
            status: MicaStatus.done,
          ),
        ]),
      ],
    );
  }
}

/// Two texts at the ends of a line, or under each other when they don't fit.
class _Ends extends StatelessWidget {
  const _Ends(this.start, this.end);

  final Widget start, end;

  @override
  Widget build(BuildContext context) => SizedBox(
    width: double.infinity,
    child: Wrap(
      alignment: WrapAlignment.spaceBetween,
      crossAxisAlignment: WrapCrossAlignment.end,
      children: [start, end],
    ),
  );
}

class _Heading extends StatelessWidget {
  const _Heading(this.title, {this.action});

  final String title;
  final String? action;

  @override
  Widget build(BuildContext context) => Row(
    crossAxisAlignment: CrossAxisAlignment.baseline,
    textBaseline: TextBaseline.alphabetic,
    children: [
      Expanded(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(12, 14, 4, 6),
          child: Text(title, style: TextTheme.of(context).titleMedium),
        ),
      ),
      if (action case final action?)
        TextButton(
          onPressed: () {},
          style: TextButton.styleFrom(
            minimumSize: Size.zero,
            tapTargetSize: MaterialTapTargetSize.shrinkWrap,
            padding: const EdgeInsets.fromLTRB(12, 12, 12, 6),
          ),
          child: Text(action),
        ),
    ],
  );
}

class _Group extends StatelessWidget {
  const _Group(this.items);

  final List<_Item> items;

  @override
  Widget build(BuildContext context) => Column(
    children: [
      for (final (i, item) in items.indexed)
        MicaListRow(
          index: i,
          count: items.length,
          muted: item.status == MicaStatus.done,
          child: item,
        ),
    ],
  );
}

class _Item extends StatelessWidget {
  const _Item(
    this.title,
    this.list,
    this.time,
    this.color, {
    this.status = MicaStatus.empty,
    this.mark,
  });

  final String title, list, time;
  final MicaLabel color;
  final MicaStatus status;
  final Color? mark;

  @override
  Widget build(BuildContext context) => ListTile(
    onTap: () {},
    // The circle and the time stand beside the title, not the whole row.
    titleAlignment: ListTileTitleAlignment.top,
    leading: MicaStatusCircle(
      status,
      label: switch (status) {
        MicaStatus.empty => null,
        MicaStatus.half => MicaLabel.amber,
        MicaStatus.done => MicaLabel.green,
      },
      semanticLabel: status.name,
      onTap: () {},
    ),
    title: Text(title),
    subtitle: Text.rich(
      TextSpan(
        children: [
          WidgetSpan(
            alignment: PlaceholderAlignment.middle,
            child: Padding(
              padding: const EdgeInsets.only(right: 6),
              child: CircleAvatar(
                radius: 4,
                backgroundColor: color.color(context),
              ),
            ),
          ),
          TextSpan(text: list),
        ],
      ),
    ),
    trailing: Row(
      mainAxisSize: MainAxisSize.min,
      spacing: 6,
      children: [
        if (mark != null) Icon(Icons.priority_high, size: 14, color: mark),
        Text(time),
      ],
    ),
  );
}
