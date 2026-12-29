import 'dart:math';

import 'package:material_ui/material_ui.dart';

import 'layout.dart';

/// An app's frame: its places, its menu, a search bar and the current page.
///
/// In a wide window it has a top bar, a narrow strip with the [places], the
/// [menu] beside it and the page in a rounded panel. The menu button closes
/// only the menu. Below 900 pixels the menu starts closed and slides over the
/// page. On a phone the menu button sits in the search bar, the menu slides
/// over everything, and the places are tabs at the bottom.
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
    required this.search,
    this.action,
    this.actions = const [],
    this.barInset = 0,
    required this.child,
  });

  /// The app's logo, drawn 28 wide, and its name.
  final Widget logo;
  final String name;

  /// The app's main places, two to five of them.
  final List<NavigationDestination> places;

  /// The current place's index, or null on a page that only the menu has.
  final int? place;

  final ValueChanged<int> onPlace;

  /// `MicaMenuItem`s and `MicaMenuHeading`s. A [Divider] between them shows on
  /// a phone only.
  final List<Widget> menu;

  /// Returns a [SearchBar] with this `leading` and `trailing`.
  final Widget Function(Widget leading, List<Widget> trailing) search;

  /// The app's main action, a [FloatingActionButton.extended]. It is on top of
  /// the menu in a wide window, and at the bottom of the screen on a phone.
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
  State<MicaFrame> createState() => _MicaFrameState();
}

class _MicaFrameState extends State<MicaFrame> {
  // The keys keep the page and the menu as they are when the window's width
  // changes the layout around them.
  final _scaffold = GlobalKey<ScaffoldState>();
  final _page = GlobalKey();
  bool _open = true;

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

  Widget _menuButton({required bool docked}) {
    final words = MaterialLocalizations.of(context);
    return MergeSemantics(
      child: Semantics(
        expanded: docked ? _open : null,
        child: IconButton(
          tooltip: docked && _open
              ? words.closeButtonTooltip
              : words.openAppDrawerTooltip,
          onPressed: () {
            final scaffold = _scaffold.currentState!;
            if (docked) {
              setState(() => _open = !_open);
            } else if (scaffold.isDrawerOpen) {
              scaffold.closeDrawer();
            } else {
              scaffold.openDrawer();
            }
          },
          icon: const Icon(Icons.menu),
        ),
      ),
    );
  }

  Widget _wide(BuildContext context) {
    final colors = ColorScheme.of(context);
    final docked = MediaQuery.sizeOf(context).width >= 900;
    final still = MediaQuery.disableAnimationsOf(context);

    final top = Row(
      children: [
        SizedBox(width: 12 + widget.barInset),
        _menuButton(docked: docked),
        const SizedBox(width: 24),
        // It gives up the inset, so the search bar stays above the page.
        SizedBox(
          width: max(0, 234 - widget.barInset),
          child: _brand(TextTheme.of(context).titleLarge!),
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

    final strip = Padding(
      padding: const EdgeInsets.only(top: 2),
      child: NavigationRail(
        backgroundColor: Colors.transparent,
        minWidth: 72,
        labelType: NavigationRailLabelType.all,
        scrollable: true,
        selectedIndex: widget.place,
        onDestinationSelected: widget.onPlace,
        destinations: [
          for (final place in widget.places)
            NavigationRailDestination(
              icon: place.icon,
              selectedIcon: place.selectedIcon,
              label: Text(place.label),
              padding: EdgeInsets.zero,
            ),
        ],
      ),
    );

    // From the strip to the page.
    final menu = SizedBox(
      width: 246,
      child: Padding(
        padding: const EdgeInsetsDirectional.only(start: 2, top: 10, end: 12),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (widget.action case final action?)
              Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: FloatingActionButtonTheme(
                  data: FloatingActionButtonTheme.of(context).copyWith(
                    elevation: 0,
                    focusElevation: 0,
                    hoverElevation: 0,
                    highlightElevation: 0,
                    extendedIconLabelSpacing: 12,
                    extendedPadding: const EdgeInsetsDirectional.only(
                      start: 16,
                      end: 24,
                    ),
                    extendedTextStyle: TextTheme.of(context).labelLarge,
                  ),
                  child: action,
                ),
              ),
            Expanded(
              child: DividerTheme(
                data: const DividerThemeData(
                  color: Colors.transparent,
                  space: 0,
                ),
                child: ListView(
                  padding: const EdgeInsets.only(bottom: 16),
                  children: widget.menu,
                ),
              ),
            ),
          ],
        ),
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
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  strip,
                  Expanded(
                    // Cuts the menu's shadow at the strip and the top bar.
                    child: ClipRect(
                      child: Scaffold(
                        key: _scaffold,
                        backgroundColor: Colors.transparent,
                        drawerScrimColor: Colors.transparent,
                        drawer: docked
                            ? null
                            : Drawer(
                                width: 246,
                                elevation: 3,
                                shadowColor: colors.shadow,
                                shape: const RoundedRectangleBorder(
                                  borderRadius:
                                      BorderRadiusDirectional.horizontal(
                                        end: Radius.circular(16),
                                      ),
                                ),
                                child: menu,
                              ),
                        body: Row(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            if (docked)
                              // The menu slides under the strip as the page
                              // takes its room. It stays built when closed, so
                              // opening it is as quick as closing it.
                              TweenAnimationBuilder(
                                tween: Tween(end: _open ? 246.0 : 12.0),
                                duration: still
                                    ? Duration.zero
                                    : Durations.medium2,
                                curve: Easing.standard,
                                builder: (context, width, menu) => SizedBox(
                                  width: width,
                                  child: OverflowBox(
                                    alignment: AlignmentDirectional.centerEnd,
                                    minWidth: 246,
                                    maxWidth: 246,
                                    child: Visibility(
                                      visible: width > 12,
                                      maintainState: true,
                                      child: menu!,
                                    ),
                                  ),
                                ),
                                child: RepaintBoundary(child: menu),
                              )
                            else
                              const SizedBox(width: 12),
                            Expanded(
                              child: Padding(
                                padding: const EdgeInsetsDirectional.only(
                                  end: 16,
                                  bottom: 16,
                                ),
                                child: Material(
                                  color: colors.surfaceContainerLowest,
                                  borderRadius: BorderRadius.circular(16),
                                  clipBehavior: Clip.antiAlias,
                                  child: _content,
                                ),
                              ),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ),
                ],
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
                child: _bar(
                  widget.search(_menuButton(docked: false), widget.actions),
                ),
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
