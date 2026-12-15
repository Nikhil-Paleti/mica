<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/wordmark-dark.svg" />
    <img src=".github/wordmark-light.svg" alt="mica" height="40" />
  </picture>
</h1>

mica is a design system for Svelte 5 apps: CSS design tokens, written guidelines and more than seventy components, built on [Bits UI](https://bits-ui.com) for keyboard and screen-reader behaviour.

The look: quiet and dense, with neutral zinc grays, one monochrome accent, Geist type and hairline borders, in light and dark.

## Install

mica installs straight from a GitHub tag; it is not on the npm registry.

```sh
npm install github:Nikhil-Paleti/mica#v0.14.0
```

That adds `"mica": "github:Nikhil-Paleti/mica#v0.14.0"` to your `package.json`. Bits UI and mica's other dependencies come with it. You need Svelte 5 and a bundler that compiles `.svelte` files, such as Vite with `@sveltejs/vite-plugin-svelte`, or SvelteKit. mica ships its source, not a build, and uses only the TypeScript that Svelte strips on its own, so no extra setup is needed.

## Set up the CSS

Import the styles once, where your app starts:

```ts
import "mica/tokens.css"; // colors, spacing, type, radii, shadows, sizes
import "mica/base.css"; // page, body text, headings, code; also loads fonts.css
```

- `tokens.css` defines every `--mica-*` variable. Components read them, so it is required.
- `base.css` styles the page and the elements outside components, and imports `fonts.css`.
- `fonts.css` loads Geist and Geist Mono from the package, so nothing is fetched from outside. Import it on its own only if you skip `base.css`.
- `prose.css` (optional) styles Markdown output inside `class="mica-prose"`.

## Use a component

```svelte
<script lang="ts">
  import { Button, TextField } from "mica";

  let name = $state("");
</script>

<TextField label="Name" bind:value={name} placeholder="Ada Lovelace" />
<Button variant="primary" onclick={() => alert(`Hi ${name}`)}>Say hi</Button>
```

Every component has a page on the docs site with a live demo, a usage snippet and its props (see [Docs site](#docs-site)).

## Components

Twelve groups, plus shared helpers. Import from `mica`, or from one group:

```ts
import { Button, Select } from "mica/inputs";
```

| Import             | What's in it                                                               | Main exports                                                                                                                                                      |
| ------------------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mica/foundations` | Color helpers and breakpoints (the tokens themselves are in `tokens.css`). | `appAccent`, `breakpoints`, `colorShades`, `colorValue`, `labelHues`, `media`, `stateTones`                                                                       |
| `mica/inputs`      | Buttons, toggles, choice controls and text entry.                          | `Button`, `Checkbox`, `Combobox`, `Field`, `RadioGroup`, `SegmentedControl`, `Select`, `Slider`, `Switch`, `TagField`, `TextField`, `ToggleButton`, `ToggleGroup` |
| `mica/datetime`    | Dates, times, durations and calendar grids.                                | `DateField`, `DayStrip`, `DurationPicker`, `HistoryStrip`, `MonthGrid`, `RelativeTime`, `TimeField`, `YearGrid`                                                   |
| `mica/overlays`    | Dialogs, sheets, popovers, tooltips, menus and the command palette.        | `CommandPalette`, `Dialog`, `Menu`, `Popover`, `Sheet`, `Tooltip`                                                                                                 |
| `mica/layout`      | Panels, cards, split views, headers and disclosures.                       | `Accordion`, `Card`, `CardDisclosure`, `PageHeader`, `Panel`, `SidePanel`, `SplitView`, `Subhead`                                                                 |
| `mica/navigation`  | Sidebars, nav items, tabs and switchers.                                   | `NavItem`, `NavSection`, `Sidebar`, `Switcher`, `TabBar`, `Tabs`                                                                                                  |
| `mica/lists`       | Rows, grouped and column lists, trees and boards.                          | `Board`, `ColumnRow`, `DragHandle`, `ListColumns`, `ListGroup`, `ListRow`, `TreeRow`                                                                              |
| `mica/display`     | Badges, keys, stats, status dots, media and highlights.                    | `Badge`, `Highlight`, `Kbd`, `MediaThumbnail`, `Stat`, `StatusDot`, `formatLength`                                                                                |
| `mica/feedback`    | Toasts, empty states, skeletons and new-item pills.                        | `EmptyState`, `NewItemsPill`, `Skeleton`, `SkeletonRows`, `Toaster`, `toast`                                                                                      |
| `mica/charts`      | Progress, meters and small bar charts.                                     | `BarList`, `CapacityMeter`, `EstimateBar`, `ProgressBar`, `ProgressCount`, `ProgressRing`, `SlotMeter`, `Sparkbars`, `WeekdayBars`                                |
| `mica/icons`       | Icons, icon chips and app marks.                                           | `AppMark`, `Icon`, `IconChip`, `addIcons`, `iconNames`                                                                                                            |
| `mica/icons/extra` | Extra icons for activities and hobbies, added with `addIcons(extraIcons)`. | `extraIcons`, `extraIconNames`                                                                                                                                    |
| `mica/patterns`    | Patterns for tracked items (tasks, issues, requests).                      | `ParentLine`, `PriorityIcon`, `StatusIcon`, `TimerBar`, `TimerToggle`                                                                                             |
| `mica/utils`       | Small helpers the components share, for apps that need them too.           | `Option`, `formatDate`, `formatDuration`, `formatRelative`, `formatTime`, `match`, `rank`, `withLabels`, `motionSafe` and more                                    |

Words built into components are English by default. Every component that has any takes a `labels` prop to replace them, and the ones that write numbers or dates take a `locale`.

## Theming

Light and dark ship together. The theme follows the system; set `data-theme="light"` or `data-theme="dark"` on `<html>` (or any element) to force one.

The accent that marks actions (`--mica-accent`) is monochrome: near-black in light, near-white in dark. Your app's own color goes in `--mica-app-accent`, used for its mark and for where you are (the current nav item, row and tab). Set it once on the root element with `appAccent`, from a label hue (`"teal"`, `"blue"`, ...) or any CSS color:

```ts
import { appAccent } from "mica/foundations";

document.documentElement.style.cssText += appAccent("teal");
```

Use `--mica-*` variables in your own CSS too, never raw colors or pixel values, so your screens follow the theme. The [guidelines](docs/guidelines.md) list the tokens and when to use each.

## Docs site

The docs site shows every component live, in light and dark, with a usage snippet and a props table read from the component's own types. It runs in Docker, so Docker is the only thing to install.

```sh
git clone https://github.com/Nikhil-Paleti/mica.git && cd mica
./dev.sh
```

Then open http://localhost:5173. It works on macOS, Linux and Windows (from a WSL 2 terminal, with Docker Desktop's WSL integration turned on). See [CONTRIBUTING.md](CONTRIBUTING.md) for the other commands and for working on mica itself.

## Docs

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, components, motion, accessibility, writing.
- [Interaction patterns](docs/patterns.md): creating things, navigation, page headers, empty states, confirmations and undo, forms, groups people make, keyboard shortcuts.
- [Versioning](docs/versioning.md): which versions can break what, and how to pin and upgrade.
- [Migrating to 0.13](docs/migrating-to-0.13.md): every rename, deprecation, visual and behaviour change in 0.13, by group.
- [Migrating to 0.14](docs/migrating-to-0.14.md): every name 0.14 removes, and what to use instead.
- [Changelog](CHANGELOG.md)

## Logo

The cleaved hexagon, in `src/logo/`. `mark` and `wordmark` take the text color (`currentColor`); the `-accent` versions add the blue plate. `favicon.svg` carries its own colors and follows the system theme.

```ts
import markUrl from "mica/logo/mark-accent.svg";
```

## Licence

MIT, see [LICENSE](LICENSE). The bundled Geist and Geist Mono fonts are under the SIL Open Font License 1.1; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
