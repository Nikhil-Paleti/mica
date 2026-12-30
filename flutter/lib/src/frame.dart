import 'dart:math';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import 'layout.dart';
import 'shrink.dart';

// Material's widths for a navigation rail, closed and open.
const _iconsWidth = 80.0, _menuWidth = 256.0;

/// An app's frame: its menu, its places, a search bar and the current page.
///
/// A wide window has a top bar, the [menu] at the side and the page in a
/// rounded panel. The menu button shrinks the menu to its icons, with their
/// names under them, and the page takes the room. Below 900 pixels the menu
/// starts that way, and opens over the page. On a phone the menu button sits in
/// the search bar, the menu slides over everything, and the [places] are tabs at
/// the bottom.
///
/// Put one around all of an app's pages, below the app's [Navigator], so the
/// menu stays as it was left when the page changes.
class MicaFrame extends StatefulWidget {
  const MicaFrame({
    super.key,
    required this.logo,
    required this.name,
    required this.places,
    required this.place,
    required this.onPlace,
    required this.menu,
    this.initiallyOpen = true,
    this.onMenuChanged,
    required this.search,
    this.action,
    this.actions = const [],
    this.barInset = 0,
    required this.child,
  });

  /// The app's logo, drawn 28 wide, and its name.
  final Widget logo;
  final String name;

  /// A phone's tabs: the app's main places, two to five of them. A wide window
  /// has only the [menu], so put them there too.
  final List<NavigationDestination> places;

  /// The current place's index, or null on a page that only the menu has.
  final int? place;

  final ValueChanged<int> onPlace;

  /// `MicaMenuItem`s, `MicaMenuHeading`s and [Divider]s.
  final List<Widget> menu;

  /// Whether the menu of a window of 900 pixels or more starts open.
  final bool initiallyOpen;

  /// Called when that menu opens or closes, so an app can remember it. To open
  /// or close the menu from code, see [MicaFrameState.toggleMenu].
  final ValueChanged<bool>? onMenuChanged;

  /// Returns a [SearchBar] with this `leading` and `trailing`.
  final Widget Function(Widget leading, List<Widget> trailing) search;

  /// The app's main action, a [FloatingActionButton.extended] with an icon. It
  /// is on top of the menu in a wide window, and at the bottom of the screen on
  /// a phone.
  final Widget? action;

  /// Icon buttons at the end of the top bar, or of a phone's search bar.
  final List<Widget> actions;

  /// Room to leave free at the start of the top bar, or before a phone's search
  /// bar: about 80 for a Mac window's buttons when the window has no title bar,
  /// and none in full screen.
  final double barInset;

  /// The current page.
  final Widget child;

  @override
  State<MicaFrame> createState() => MicaFrameState();
}

/// Reach it with a `GlobalKey<MicaFrameState>` on the frame.
class MicaFrameState extends State<MicaFrame>
    with SingleTickerProviderStateMixin {
  // The key keeps the page as it is when the window's width changes the layout
  // around it.
  final _page = GlobalKey();
  final _scaffold = GlobalKey<ScaffoldState>();
  final _focus = FocusNode(skipTraversal: true);

  /// How open the menu is, from 0 to 1.
  late final _slide = AnimationController(vsync: this);
  late bool _open = widget.initiallyOpen;

  /// Whether the menu is beside the page, and not over it.
  bool? _docked;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final docked = MediaQuery.sizeOf(context).width >= 900;
    if (docked == _docked) return;
    _docked = docked;
    _shown.value = docked && _open;
    _slide.value = _shown.value ? 1 : 0;
  }

  @override
  void dispose() {
    _slide.dispose();
    _shown.dispose();
    _focus.dispose();
    super.dispose();
  }

  /// Whether the menu is open, or on its way there.
  final _shown = ValueNotifier(true);

  /// Whether it is open over the page.
  bool get _over => !_docked! && _shown.value;

  /// Opens or closes the menu, as its button does.
  void toggleMenu() {
    if (_scaffold.currentState case final phone?) {
      return phone.isDrawerOpen ? phone.closeDrawer() : phone.openDrawer();
    }
    setState(() => _shown.value = !_shown.value);
    _slide.animateTo(
      _shown.value ? 1 : 0,
      duration: MediaQuery.disableAnimationsOf(context)
          ? Duration.zero
          : Durations.medium2,
      curve: Easing.standard,
    );
    if (_docked!) {
      widget.onMenuChanged?.call(_open = _shown.value);
    } else if (_over) {
      _focus.requestFocus();
    }
  }

  @override
  Widget build(BuildContext context) =>
      context.isWide ? _wide(context) : _phone(context);

  /// The top bar, or a phone's search bar, with buttons of one size.
  Widget _bar(Widget child) => IconButtonTheme(
    data: IconButtonThemeData(
      style: IconButton.styleFrom(
        fixedSize: const Size.square(48),
        foregroundColor: ColorScheme.of(context).onSurfaceVariant,
      ),
    ),
    child: child,
  );

  Widget get _content => KeyedSubtree(key: _page, child: widget.child);

  Widget _brand(TextStyle style) => Row(
    mainAxisSize: MainAxisSize.min,
    spacing: 10,
    children: [
      SizedBox.square(dimension: 28, child: widget.logo),
      Flexible(
        child: Text(
          widget.name,
          style: style,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
        ),
      ),
    ],
  );

  Widget _menuButton({bool? open}) {
    final words = MaterialLocalizations.of(context);
    return MergeSemantics(
      child: Semantics(
        expanded: open,
        child: IconButton(
          tooltip: open ?? false
              ? words.closeButtonTooltip
              : words.openAppDrawerTooltip,
          onPressed: toggleMenu,
          icon: const Icon(Icons.menu),
        ),
      ),
    );
  }

  Widget _wide(BuildContext context) {
    final colors = ColorScheme.of(context);
    // In line with the menu's icons.
    final start = max(16.0, widget.barInset);

    final top = Row(
      children: [
        SizedBox(width: start),
        TapRegion(
          groupId: this,
          child: _menuButton(open: _shown.value),
        ),
        const SizedBox(width: 8),
        // The search bar starts above the page, unless the name is longer.
        ConstrainedBox(
          constraints: BoxConstraints(
            minWidth: max(0, _menuWidth - start - 56),
            maxWidth: 234,
          ),
          child: Padding(
            padding: const EdgeInsetsDirectional.only(end: 12),
            child: _brand(TextTheme.of(context).titleLarge!),
          ),
        ),
        Expanded(
          child: Align(
            alignment: AlignmentDirectional.centerStart,
            child: SearchBarTheme(
              data: SearchBarTheme.of(context).copyWith(
                constraints: const BoxConstraints(maxWidth: 720, minHeight: 48),
                padding: const WidgetStatePropertyAll(
                  EdgeInsetsDirectional.only(start: 14),
                ),
              ),
              child: widget.search(
                Padding(
                  padding: const EdgeInsetsDirectional.only(end: 2),
                  child: Icon(Icons.search, color: colors.onSurfaceVariant),
                ),
                const [],
              ),
            ),
          ),
        ),
        const SizedBox(width: 8),
        ...widget.actions,
        const SizedBox(width: 16),
      ],
    );

    final menu = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        const SizedBox(height: 10),
        if (widget.action case final action?)
          Padding(
            padding: const EdgeInsetsDirectional.only(start: 8, bottom: 16),
            child: FloatingActionButtonTheme(
              data: FloatingActionButtonTheme.of(context).copyWith(
                elevation: 0,
                focusElevation: 0,
                hoverElevation: 0,
                highlightElevation: 0,
                extendedIconLabelSpacing: 16,
                extendedPadding: const EdgeInsetsDirectional.only(
                  start: 16,
                  end: 24,
                ),
                extendedTextStyle: TextTheme.of(context).labelLarge,
              ),
              child: ShrinkToIcon(radius: 16, child: action),
            ),
          ),
        Expanded(
          child: AnimatedBuilder(
            animation: _slide,
            builder: (context, child) => DividerTheme(
              data: DividerThemeData(
                space: 17,
                endIndent: (_menuWidth - _iconsWidth) * (1 - _slide.value),
              ),
              child: child!,
            ),
            child: ListView(
              padding: const EdgeInsets.fromLTRB(8, 0, 8, 16),
              children: widget.menu,
            ),
          ),
        ),
      ],
    );

    final side = Focus(
      focusNode: _focus,
      onKeyEvent: (_, event) {
        if (!_over || event.logicalKey != LogicalKeyboardKey.escape) {
          return KeyEventResult.ignored;
        }
        if (event is KeyDownEvent) toggleMenu();
        return KeyEventResult.handled;
      },
      child: TapRegion(
        groupId: this,
        onTapOutside: _over ? (_) => toggleMenu() : null,
        consumeOutsideTaps: _over,
        child: Material(
          color: colors.surfaceContainerLow,
          elevation: _over ? 3 : 0,
          shadowColor: colors.shadow,
          borderRadius: const BorderRadiusDirectional.horizontal(
            end: Radius.circular(16),
          ),
          child: Padding(
            // The rows are 12 from the sides. The names in a closed menu may be
            // wider than that.
            padding: const EdgeInsets.symmetric(horizontal: 4),
            // The menu is always as wide as when it is open, so its icons don't
            // move sideways: only what shows of it changes.
            child: ClipRect(
              child: OverflowBox(
                alignment: AlignmentDirectional.centerStart,
                minWidth: _menuWidth - 8,
                maxWidth: _menuWidth - 8,
                child: MenuScope(
                  open: _shown,
                  slide: _slide,
                  close: () => _over ? toggleMenu() : null,
                  child: menu,
                ),
              ),
            ),
          ),
        ),
      ),
    );

    final page = Padding(
      padding: const EdgeInsetsDirectional.only(end: 16, bottom: 16),
      child: Material(
        color: colors.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(16),
        clipBehavior: Clip.antiAlias,
        child: _content,
      ),
    );

    return Scaffold(
      backgroundColor: colors.surfaceContainerLow,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 8),
              child: _bar(top),
            ),
            Expanded(
              // Cuts the menu's shadow at the top bar.
              child: ClipRect(
                child: AnimatedBuilder(
                  animation: _slide,
                  builder: (context, _) {
                    final width =
                        _iconsWidth + (_menuWidth - _iconsWidth) * _slide.value;
                    return Stack(
                      fit: StackFit.expand,
                      children: [
                        Padding(
                          padding: EdgeInsetsDirectional.only(
                            start: _docked! ? width : _iconsWidth,
                          ),
                          child: page,
                        ),
                        PositionedDirectional(
                          start: 0,
                          top: 0,
                          bottom: 0,
                          width: width,
                          child: side,
                        ),
                      ],
                    );
                  },
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _phone(BuildContext context) {
    final place = widget.place;
    final padding = MediaQuery.paddingOf(context);

    return Scaffold(
      key: _scaffold,
      backgroundColor: ColorScheme.of(context).surfaceContainerLow,
      drawer: Drawer(
        child: DividerTheme(
          data: const DividerThemeData(space: 17),
          child: ListView(
            padding: EdgeInsets.only(
              // On the search bar's line where no status bar is above.
              top: max(padding.top + 6, 22),
              bottom: padding.bottom + 16,
            ),
            children: [
              Padding(
                padding: EdgeInsetsDirectional.fromSTEB(
                  24 + widget.barInset,
                  0,
                  24,
                  18,
                ),
                child: _brand(
                  TextTheme.of(context).titleLarge!
                      .copyWith(fontSize: 24, height: 28 / 24),
                ),
              ),
              ...widget.menu,
            ],
          ),
        ),
      ),
      body: SafeArea(
        bottom: false,
        minimum: const EdgeInsets.only(top: 8),
        child: Column(
          children: [
            Padding(
              padding: EdgeInsetsDirectional.only(
                start: 16 + widget.barInset,
                end: 16,
              ),
              child: SearchBarTheme(
                data: SearchBarTheme.of(context).copyWith(
                  constraints: const BoxConstraints(minHeight: 56),
                  padding: const WidgetStatePropertyAll(
                    EdgeInsets.symmetric(horizontal: 4),
                  ),
                ),
                child: _bar(widget.search(_menuButton(), widget.actions)),
              ),
            ),
            Expanded(child: _content),
          ],
        ),
      ),
      floatingActionButton: widget.action,
      floatingActionButtonLocation: const _AboveTabs(),
      bottomNavigationBar: MediaQuery(
        // Keeps the outer tabs away from the screen's round corners.
        data: MediaQuery.of(context)
            .copyWith(padding: padding.copyWith(left: 16, right: 16, top: 4)),
        child: NavigationBar(
          height: 60,
          selectedIndex: place ?? 0,
          onDestinationSelected: widget.onPlace,
          destinations: [
            for (final p in widget.places)
              // Flutter's bar always has a current tab, so when no place is the
              // current one, the first is drawn like the others. A screen
              // reader still calls it selected.
              place == null
                  ? NavigationDestination(icon: p.icon, label: p.label)
                  : p,
          ],
          indicatorColor: place == null ? Colors.transparent : null,
          labelTextStyle: place == null
              ? WidgetStatePropertyAll(
                  NavigationRailTheme.of(context).unselectedLabelTextStyle,
                )
              : null,
        ),
      ),
    );
  }
}

/// 12 pixels above the tabs, where Flutter leaves 16.
class _AboveTabs extends StandardFabLocation
    with FabEndOffsetX, FabFloatOffsetY {
  const _AboveTabs();

  @override
  double getOffsetY(ScaffoldPrelayoutGeometry geometry, double adjustment) =>
      super.getOffsetY(geometry, adjustment) + 4;
}
