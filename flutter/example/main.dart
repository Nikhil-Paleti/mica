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

/// The menu items that show the ones under them. An app would save it.
final _open = ValueNotifier({'Lists', 'Work'});

void _fold(String name) => _open.value = _open.value.contains(name)
    ? _open.value.difference({name})
    : {..._open.value, name};

class Home extends StatelessWidget {
  const Home({super.key});

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final blue = MicaLabel.blue.color(context);
    final green = MicaLabel.green.color(context);
    final wide = context.isWide;

    return MicaFrame(
      logo: Icon(Icons.task_alt, size: 28, color: colors.primary),
      name: 'Tasks',
      search: (leading, trailing) => SearchBar(
        hintText: 'Search tasks',
        leading: leading,
        trailing: trailing,
      ),
      actions: [
        if (wide)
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
        if (!wide) const Divider(),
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
        // A phone has these two as tabs.
        if (wide) ...[
          MicaMenuItem(
            icon: Icons.date_range_outlined,
            label: 'Calendar',
            onTap: () {},
          ),
          MicaMenuItem(icon: Icons.repeat, label: 'Habits', onTap: () {}),
        ],
        MicaMenuItem(
          icon: Icons.sticky_note_2_outlined,
          label: 'Notes',
          onTap: () {},
        ),
        if (!wide) const Divider(),
        MicaMenuItem(icon: Icons.bar_chart, label: 'Review', onTap: () {}),
        MicaMenuItem(
          icon: Icons.archive_outlined,
          label: 'Archive',
          onTap: () {},
        ),
        const Divider(),
        // Only these items are built again when one opens or closes.
        ValueListenableBuilder(
          valueListenable: _open,
          builder: (context, open, _) => MicaMenuItem(
            icon: Icons.grid_view_outlined,
            label: 'Lists',
            action: IconButton(
              tooltip: 'New list',
              onPressed: () {},
              icon: const Icon(Icons.add),
            ),
            expanded: open.contains('Lists'),
            onExpand: () => _fold('Lists'),
            onTap: () {},
            children: [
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
                expanded: open.contains('Work'),
                onExpand: () => _fold('Work'),
                onTap: () {},
                children: [
                  for (final name in ['Release tools', 'Office move'])
                    MicaMenuItem(
                      icon: Icons.folder_outlined,
                      iconColor: green,
                      label: name,
                      onTap: () {},
                    ),
                ],
              ),
              MicaMenuItem(
                icon: Icons.menu_book_outlined,
                iconColor: MicaLabel.purple.color(context),
                label: 'Reading',
                onTap: () {},
              ),
            ],
          ),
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
      'Fri',
      due: 'Today',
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
        if (wide) const _Columns(),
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
    final second = ColorScheme.of(context).onSurfaceVariant;

    return Padding(
      padding: wide
          ? const EdgeInsets.fromLTRB(32, 14, 32, 14)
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
                Flexible(
                  child: Text(
                    title,
                    style: wide
                        ? text.titleSmall!.copyWith(color: second)
                        : text.titleMedium,
                  ),
                ),
                if (wide)
                  Text(count, style: text.bodyMedium!.copyWith(color: second)),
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
                textStyle: text.labelLarge,
              ),
              child: Text(action),
            ),
        ],
      ),
    );
  }
}

/// The names of the columns in a wide window.
class _Columns extends StatelessWidget {
  const _Columns();

  @override
  Widget build(BuildContext context) {
    final style = TextTheme.of(context).titleSmall!
        .copyWith(color: ColorScheme.of(context).onSurfaceVariant);
    return ListTile(
      minTileHeight: 48,
      contentPadding: const EdgeInsets.symmetric(horizontal: 32),
      titleTextStyle: style,
      leadingAndTrailingTextStyle: style,
      leading: const SizedBox(width: 52),
      title: const Text('Title'),
      trailing: _cells(
        context,
        const Text('List'),
        const Text('Time'),
        const Text('Day'),
        const Text('Due'),
      ),
    );
  }
}

/// A row's cells after its title, as wide in every row. A narrow window has no
/// room for the list.
Widget _cells(
  BuildContext context,
  Widget list,
  Widget length,
  Widget day,
  Widget due, [
  List<IconButton> actions = const [],
]) {
  final last = Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      SizedBox(width: 116, child: day),
      SizedBox(
        width: 48,
        child: Align(alignment: AlignmentDirectional.centerEnd, child: due),
      ),
    ],
  );
  return Row(
    mainAxisSize: MainAxisSize.min,
    children: [
      if (MediaQuery.sizeOf(context).width >= 1100)
        SizedBox(width: 132, child: list),
      SizedBox(
        width: 124,
        child: Align(
          alignment: AlignmentDirectional.centerStart,
          child: length,
        ),
      ),
      SizedBox(
        width: 164,
        child: Align(
          alignment: AlignmentDirectional.centerEnd,
          child: actions.isEmpty
              ? last
              : MicaRowActions(actions: actions, child: last),
        ),
      ),
    ],
  );
}

/// Columns in a wide window, and two or three lines on a phone.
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
    this.due = '',
    this.status = MicaStatus.empty,
  });

  final String title, list, length, time, due;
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
    final when = Text(
      time,
      style: text.bodyMedium!.copyWith(
        fontWeight: late ? FontWeight.w500 : null,
        color: late ? colors.error : second,
      ),
    );

    if (wide) {
      return ListTile(
        onTap: () {},
        leading: Row(
          mainAxisSize: MainAxisSize.min,
          spacing: 14,
          children: [_Priority(priority, 20), circle],
        ),
        title: Text(title, maxLines: 1, overflow: TextOverflow.ellipsis),
        trailing: _cells(
          context,
          Text(list, maxLines: 1, overflow: TextOverflow.ellipsis),
          _Length(length),
          when,
          Text(due),
          [
            for (final (icon, name) in [
              (Icons.start, 'Move to tomorrow'),
              (Icons.calendar_today_outlined, 'Pick a day'),
              (Icons.schedule, 'Log time'),
              (Icons.archive_outlined, 'Archive'),
            ])
              IconButton(tooltip: name, onPressed: () {}, icon: Icon(icon)),
          ],
        ),
      );
    }

    final dot = CircleAvatar(radius: 5, backgroundColor: color.color(context));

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
          if (priority > 0) _Priority(priority, 16),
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

/// How long a task takes, as the web's outlined `Badge`.
class _Length extends StatelessWidget {
  const _Length(this.length);

  final String length;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    return Container(
      height: 20,
      padding: const EdgeInsets.symmetric(horizontal: 6),
      decoration: BoxDecoration(
        border: Border.all(color: colors.outline),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        spacing: 4,
        children: [
          Icon(Icons.hourglass_empty, size: 12, color: colors.onSurfaceVariant),
          Text(
            length,
            style: TextTheme.of(context).labelSmall!
                .copyWith(color: colors.onSurfaceVariant),
          ),
        ],
      ),
    );
  }
}

/// A red mark when urgent, one or two bars out of three, and dashes for none.
class _Priority extends StatelessWidget {
  const _Priority(this.level, this.size);

  final int level;
  final double size;

  @override
  Widget build(BuildContext context) {
    final colors = ColorScheme.of(context);
    final unit = size / 14;

    return Semantics(
      label: const [
        'No priority',
        'Low priority',
        'Medium priority',
        'Urgent',
      ][level],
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
                crossAxisAlignment: level == 0
                    ? CrossAxisAlignment.center
                    : CrossAxisAlignment.end,
                mainAxisAlignment: MainAxisAlignment.center,
                spacing: unit,
                children: [
                  for (var i = 0; i < 3; i++)
                    Container(
                      width: 3 * unit,
                      height: (level == 0 ? 1.5 : 4.5 + 3 * i) * unit,
                      decoration: BoxDecoration(
                        color: colors.onSurfaceVariant.withValues(
                          alpha: level == 0 || i < level ? 1 : 0.25,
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
