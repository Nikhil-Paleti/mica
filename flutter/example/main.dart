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
    home: const Home(),
  );
}

class Home extends StatelessWidget {
  const Home({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final blue = MicaLabel.blue.color(context);
    final green = MicaLabel.green.color(context);

    return MicaFrame(
      logo: Icon(Icons.task_alt, size: 28, color: colors.primary),
      name: 'Tasks',
      search: (leading, trailing) => SearchBar(
        hintText: 'Search tasks',
        leading: leading,
        trailing: trailing,
      ),
      actions: [
        if (context.isWide)
          IconButton(
            tooltip: 'Synced',
            onPressed: () {},
            icon: const Icon(Icons.cloud_done_outlined),
          ),
        IconButton(
          tooltip: 'Settings',
          onPressed: () {},
          icon: const Icon(Icons.settings_outlined),
        ),
      ],
      places: const [
        NavigationDestination(
          icon: Icon(Icons.today_outlined),
          selectedIcon: Icon(Icons.today),
          label: 'Today',
        ),
        NavigationDestination(
          icon: Icon(Icons.date_range_outlined),
          label: 'Calendar',
        ),
        NavigationDestination(
          icon: Icon(Icons.grid_view_outlined),
          label: 'Lists',
        ),
        NavigationDestination(icon: Icon(Icons.repeat), label: 'Habits'),
      ],
      place: 0,
      onPlace: (_) {},
      action: FloatingActionButton.extended(
        onPressed: () {},
        icon: const Icon(Icons.add),
        label: const Text('New'),
      ),
      menu: [
        MicaMenuItem(
          icon: Icons.today,
          label: 'Today',
          count: 9,
          selected: true,
          onTap: () {},
        ),
        const Divider(),
        MicaMenuItem(
          icon: Icons.inbox_outlined,
          label: 'Inbox',
          count: 3,
          onTap: () {},
        ),
        MicaMenuItem(
          icon: Icons.calendar_month_outlined,
          label: 'Upcoming',
          onTap: () {},
        ),
        MicaMenuItem(
          icon: Icons.sticky_note_2_outlined,
          label: 'Notes',
          onTap: () {},
        ),
        const Divider(),
        MicaMenuItem(icon: Icons.bar_chart, label: 'Review', onTap: () {}),
        MicaMenuItem(
          icon: Icons.archive_outlined,
          label: 'Archive',
          onTap: () {},
        ),
        const Divider(),
        MicaMenuHeading(
          'Lists',
          action: IconButton(
            tooltip: 'New list',
            onPressed: () {},
            icon: const Icon(Icons.add),
          ),
        ),
        MicaMenuItem(
          icon: Icons.home_outlined,
          iconColor: blue,
          label: 'Personal',
          onTap: () {},
        ),
        MicaMenuItem(
          icon: Icons.work_outline,
          iconColor: green,
          label: 'Work',
          expanded: true,
          onExpand: () {},
          onTap: () {},
        ),
        for (final name in ['Release tools', 'Office move'])
          MicaMenuItem(
            icon: Icons.folder_outlined,
            iconColor: green,
            label: name,
            nested: true,
            onTap: () {},
          ),
        MicaMenuItem(
          icon: Icons.menu_book_outlined,
          iconColor: MicaLabel.purple.color(context),
          label: 'Reading',
          onTap: () {},
        ),
      ],
      child: const _Today(),
    );
  }
}

class _Today extends StatelessWidget {
  const _Today();

  static const _late = [
    _Task(
      'Send the parcel back',
      'The label is already on the box',
      'Personal',
      MicaLabel.blue,
      '30 min',
      'Yesterday',
      priority: 3,
      late: true,
    ),
    _Task(
      'Renew the library card',
      'They need to see a photo ID',
      'Reading',
      MicaLabel.purple,
      '15 min',
      'Sat',
      late: true,
    ),
  ];
  static const _planned = [
    _Task(
      'Fix the build script',
      'Most of the nine minutes is spent downloading the same packages',
      'Release tools',
      MicaLabel.green,
      '1 h',
      '10:30 AM',
      priority: 3,
      status: MicaStatus.half,
    ),
    _Task(
      'Call the dentist',
      'Ask for a morning in January',
      'Personal',
      MicaLabel.blue,
      '15 min',
      '12:30 PM',
    ),
    _Task(
      'Read chapter 4',
      'Stop at the end of part one',
      'Reading',
      MicaLabel.purple,
      '45 min',
      '1:30 PM',
    ),
    _Task(
      'Plan the week',
      'Start from what was left over last week',
      'Work',
      MicaLabel.green,
      '1 h',
      '3:00 PM',
      priority: 2,
    ),
    _Task(
      'Check the release notes',
      'Two sections still need a second read',
      'Release tools',
      MicaLabel.green,
      '30 min',
      '4:30 PM',
      priority: 1,
    ),
    _Task(
      'Back up the old photos',
      null,
      'Personal',
      MicaLabel.blue,
      '30 min',
      '',
    ),
    _Task(
      'Pay the rent',
      null,
      'Personal',
      MicaLabel.blue,
      '15 min',
      '',
      status: MicaStatus.done,
    ),
    _Task(
      'Answer the team’s questions',
      null,
      'Work',
      MicaLabel.green,
      '30 min',
      '',
      status: MicaStatus.done,
    ),
  ];
  static const _due = [
    _Task(
      'Cancel the old phone plan',
      'The contract ends this month',
      'Personal',
      MicaLabel.blue,
      '15 min',
      'Today',
      priority: 2,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final wide = context.isWide;
    final second = text.bodyMedium!.copyWith(color: colors.onSurfaceVariant);
    final blue = MicaLabel.blue.color(context);
    final green = MicaLabel.green.color(context);
    final purple = MicaLabel.purple.color(context);

    final date = Text(
      'Tuesday, December 29',
      maxLines: 1,
      overflow: TextOverflow.ellipsis,
      style: second,
    );
    final left = Text('4 h 45 min left', style: text.titleSmall);
    final done = Text('45 min done', style: second);
    final week = MicaWeekStrip(
      day: DateTime(2026, 12, 29),
      hasDot: (day) => day.day != 1,
      onSelected: (_) {},
    );
    final bar = MicaSegmentedBar([
      (45, colors.outline),
      (30, blue),
      (15, purple),
      (60, green),
      (15, blue),
      (45, purple),
      (60, green),
      (30, green),
      (30, blue),
    ], semanticLabel: '45 minutes done, 4 hours 45 minutes left');

    return ListView(
      padding: EdgeInsets.only(bottom: wide ? 16 : 88),
      children: [
        if (wide)
          LayoutBuilder(
            builder: (context, size) => ConstrainedBox(
              constraints: const BoxConstraints(minHeight: 60),
              child: Row(
                children: [
                  const SizedBox(width: 16),
                  Text('Today', style: text.titleLarge),
                  const SizedBox(width: 12),
                  if (size.maxWidth > 1090) ...[
                    date,
                    const Spacer(),
                    left,
                    const SizedBox(width: 12),
                    SizedBox(width: 240, child: bar),
                    const SizedBox(width: 12),
                    done,
                  ] else
                    Expanded(child: date),
                  const SizedBox(width: 28),
                  week,
                  const SizedBox(width: 8),
                  for (final (icon, name) in [
                    (Icons.chevron_left, 'Last week'),
                    (Icons.chevron_right, 'Next week'),
                  ])
                    IconButton(
                      tooltip: name,
                      onPressed: () {},
                      iconSize: 20,
                      style: IconButton.styleFrom(
                        fixedSize: const Size.square(32),
                        minimumSize: Size.zero,
                        padding: EdgeInsets.zero,
                      ),
                      icon: Icon(icon),
                    ),
                  const SizedBox(width: 12),
                ],
              ),
            ),
          )
        else
          Column(
            children: [
              const SizedBox(height: 12),
              _Ends(
                Text(
                  'Today',
                  style: second.copyWith(fontWeight: FontWeight.w500),
                ),
                date,
              ),
              const SizedBox(height: 10),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 15),
                child: week,
              ),
              const SizedBox(height: 18),
              _Ends(left, done),
              Padding(
                padding: const EdgeInsets.fromLTRB(20, 7, 20, 7),
                child: bar,
              ),
            ],
          ),
        const _Heading('Late', count: '2', action: 'Move all to today'),
        ..._rows(_late),
        const _Heading('Planned', count: '8'),
        ..._rows(_planned),
        const _Heading('Due', count: '1', action: 'Move to today'),
        ..._rows(_due),
        const _Heading('Habits', count: '2 of 4'),
        Padding(
          padding: EdgeInsets.fromLTRB(wide ? 16 : 20, 6, 20, 0),
          child: Wrap(
            spacing: 32,
            runSpacing: 12,
            children: [
              for (final (name, done) in [
                ('Stretch', true),
                ('Read', true),
                ('Practice piano', false),
                ('Walk', false),
              ])
                Row(
                  mainAxisSize: MainAxisSize.min,
                  spacing: 10,
                  children: [
                    MicaStatusCircle(
                      done ? MicaStatus.done : MicaStatus.empty,
                      label: done ? MicaLabel.green : null,
                      size: 24,
                      semanticLabel: done ? 'Done' : 'To do',
                      onTap: () {},
                    ),
                    Text(name, style: text.bodyMedium),
                  ],
                ),
            ],
          ),
        ),
      ],
    );
  }

  List<Widget> _rows(List<_Task> tasks) => [
    for (final (i, task) in tasks.indexed)
      MicaListRow(
        index: i,
        count: tasks.length,
        muted: task.status == MicaStatus.done,
        child: task,
      ),
  ];
}

/// Two texts at the ends of a line, or under each other when they don't fit.
class _Ends extends StatelessWidget {
  const _Ends(this.start, this.end);

  final Widget start, end;

  @override
  Widget build(BuildContext context) => Container(
    width: double.infinity,
    padding: const EdgeInsets.symmetric(horizontal: 20),
    child: Wrap(alignment: WrapAlignment.spaceBetween, children: [start, end]),
  );
}

class _Heading extends StatelessWidget {
  const _Heading(this.title, {required this.count, this.action});

  final String title, count;
  final String? action;

  @override
  Widget build(BuildContext context) {
    final text = TextTheme.of(context);
    final wide = context.isWide;

    return Padding(
      padding: wide
          ? const EdgeInsets.fromLTRB(16, 13, 24, 9)
          : const EdgeInsets.fromLTRB(20, 13, 20, 7),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.baseline,
        textBaseline: TextBaseline.alphabetic,
        children: [
          Expanded(
            child: Row(
              spacing: 8,
              crossAxisAlignment: CrossAxisAlignment.baseline,
              textBaseline: TextBaseline.alphabetic,
              children: [
                Flexible(child: Text(title, style: text.titleMedium)),
                if (wide)
                  Text(
                    count,
                    style: text.bodyMedium!.copyWith(
                      color: ColorScheme.of(context).onSurfaceVariant,
                    ),
                  ),
              ],
            ),
          ),
          if (action case final action?)
            TextButton(
              onPressed: () {},
              style: TextButton.styleFrom(
                minimumSize: Size.zero,
                tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                padding: EdgeInsets.zero,
                textStyle: text.labelLarge!.copyWith(
                  fontWeight: FontWeight.w500,
                ),
              ),
              child: Text(action),
            ),
        ],
      ),
    );
  }
}

/// One line in a wide window, and two or three on a phone.
class _Task extends StatelessWidget {
  const _Task(
    this.title,
    this.note,
    this.list,
    this.color,
    this.length,
    this.time, {
    this.priority = 0,
    this.late = false,
    this.status = MicaStatus.empty,
  });

  final String title, list, length, time;
  final String? note;
  final MicaLabel color;

  /// From 0, none, to 3, urgent.
  final int priority;
  final bool late;
  final MicaStatus status;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final text = TextTheme.of(context);
    final open = status != MicaStatus.done;
    final wide = context.isWide;
    final second = colors.onSurfaceVariant;

    final circle = MicaStatusCircle(
      status,
      label: switch (status) {
        MicaStatus.empty => null,
        MicaStatus.half => MicaLabel.amber,
        MicaStatus.done => MicaLabel.green,
      },
      semanticLabel: switch (status) {
        MicaStatus.empty => 'To do',
        MicaStatus.half => 'In progress',
        MicaStatus.done => 'Done',
      },
      onTap: () {},
    );
    final dot = CircleAvatar(radius: 5, backgroundColor: color.color(context));
    final when = Text(
      time,
      style: text.titleSmall!.copyWith(
        fontSize: wide ? 13 : 14,
        color: late ? colors.error : (open ? colors.onSurface : second),
      ),
    );

    if (wide) {
      return ListTile(
        onTap: () {},
        leading: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            circle,
            const SizedBox(width: 11),
            SizedBox(width: 20, child: _Priority(priority, 20)),
            const SizedBox(width: 13),
            dot,
            const SizedBox(width: 17),
            SizedBox(
              width: 188,
              child: Text(
                list,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: open
                    ? text.titleSmall
                    : text.bodyMedium!.copyWith(color: second),
              ),
            ),
          ],
        ),
        title: Text.rich(
          TextSpan(
            text: title,
            children: [
              if (note != null)
                TextSpan(
                  text: ' - $note',
                  style: TextStyle(color: second, fontWeight: FontWeight.w400),
                ),
            ],
          ),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
        trailing: MicaRowActions(
          actions: [
            for (final (icon, name) in [
              (Icons.start, 'Move to tomorrow'),
              (Icons.calendar_today_outlined, 'Pick a day'),
              (Icons.schedule, 'Log time'),
              (Icons.archive_outlined, 'Archive'),
            ])
              IconButton(tooltip: name, onPressed: () {}, icon: Icon(icon)),
          ],
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(length),
              SizedBox(
                width: 84,
                child: Align(
                  alignment: AlignmentDirectional.centerEnd,
                  child: when,
                ),
              ),
            ],
          ),
        ),
      );
    }

    return ListTile(
      onTap: () {},
      titleAlignment: ListTileTitleAlignment.top,
      leading: circle,
      title: Row(
        spacing: 8,
        children: [
          // Large text leaves little room beside the time.
          Expanded(
            child: Text(
              title,
              maxLines: MediaQuery.textScalerOf(context).scale(1) > 1.3 ? 3 : 1,
              overflow: TextOverflow.ellipsis,
            ),
          ),
          _Priority(priority, 16),
          when,
        ],
      ),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            spacing: 8,
            children: [
              dot,
              Expanded(
                child: Text(list, maxLines: 1, overflow: TextOverflow.ellipsis),
              ),
              Text(length),
            ],
          ),
          if (note != null && status == MicaStatus.half)
            Text(note!, maxLines: 1, overflow: TextOverflow.ellipsis),
        ],
      ),
    );
  }
}

/// A red mark when urgent, and one to three bars otherwise.
class _Priority extends StatelessWidget {
  const _Priority(this.level, this.size);

  final int level;
  final double size;

  @override
  Widget build(BuildContext context) {
    if (level == 0) return const SizedBox();
    final colors = ColorScheme.of(context);
    final unit = size / 14;

    return Semantics(
      label: const ['', 'Low priority', 'Medium priority', 'Urgent'][level],
      child: Container(
        width: size - 2 * unit,
        height: size - 2 * unit,
        margin: EdgeInsets.all(unit),
        decoration: BoxDecoration(
          color: level == 3 ? colors.error : null,
          borderRadius: BorderRadius.circular(3 * unit),
        ),
        child: level == 3
            ? Icon(
                Icons.priority_high,
                size: 9 * unit,
                color: colors.surfaceContainerLowest,
              )
            : Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                mainAxisAlignment: MainAxisAlignment.center,
                spacing: unit,
                children: [
                  for (var i = 0; i < 3; i++)
                    Container(
                      width: 3 * unit,
                      height: (4.5 + 3 * i) * unit,
                      decoration: BoxDecoration(
                        color: colors.onSurfaceVariant.withValues(
                          alpha: i < level ? 1 : 0.25,
                        ),
                        borderRadius: BorderRadius.circular(unit),
                      ),
                    ),
                ],
              ),
      ),
    );
  }
}
