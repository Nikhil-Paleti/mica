<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/wordmark-dark.svg" />
    <img src=".github/wordmark-light.svg" alt="mica" height="48" />
  </picture>

  <p><strong>A quiet, dense design system for Svelte 5.</strong><br />
  Design tokens, guidelines and more than seventy accessible components, built on <a href="https://bits-ui.com">Bits UI</a>.</p>

  <p><a href="https://nikhil-paleti.github.io/mica/"><strong>Docs and live demos</strong></a></p>

  <p>
    <a href="https://github.com/Nikhil-Paleti/mica/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/Nikhil-Paleti/mica?style=flat-square&label=release&color=18181b" /></a>
    <a href="LICENSE"><img alt="MIT licence" src="https://img.shields.io/github/license/Nikhil-Paleti/mica?style=flat-square&color=18181b" /></a>
    <img alt="Svelte 5" src="https://img.shields.io/badge/svelte-5-18181b?style=flat-square" />
  </p>
</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase-dark.png" />
  <img src=".github/assets/showcase-light.png" alt="A sheet of mica components: buttons, a text field, a select, a tag field, switches, checkboxes and radios, an open menu with shortcuts, tabs, a segmented control, badges, a stat with bars, a bar list, progress rings and bar, and a month calendar." />
</picture>

<p align="center"><sub>A few of mica's components, in light and dark. Drawn with <code>./dev.sh readme</code>.</sub></p>

## Why mica

- **Quiet by default.** Material 3 color roles from one seed, Material's type scale in Google Sans Flex, its shapes and state layers.
- **Light and dark** from the same tokens, following the system or set per element.
- **Your app's color** in one variable, `--mica-app-accent`, for its mark and for where you are.
- **Accessible.** Interactive parts are built on Bits UI; every action works from the keyboard, with visible focus and checked contrast.
- **Dense, app-shaped components.** Sidebars, switchers, list rows, boards, command palette, meters and small charts, not just buttons.
- **Tokens everywhere.** Every color, size, radius, shadow and duration is a `--mica-*` CSS variable you can use in your own CSS.
- **Server-safe and localizable.** Every component renders with `svelte/server`, and built-in words take a `labels` prop.

## Install

mica installs from a GitHub tag. It is not on the npm registry.

```sh
npm install github:Nikhil-Paleti/mica#v0.23.16
```

You need Svelte 5 and a bundler that compiles `.svelte` files, such as SvelteKit or Vite with `@sveltejs/vite-plugin-svelte`. mica ships its source, so there is nothing else to set up.

## Quick start

Import the styles once, where your app starts:

```ts
import "mica/tokens.css"; // every --mica-* variable: colors, spacing, type, radii, shadows
import "mica/base.css"; // page, text, headings, code; loads the bundled fonts
```

Then use the components:

```svelte
<script lang="ts">
  import { Button, TextField } from "mica";

  let name = $state("");
</script>

<TextField label="Name" bind:value={name} placeholder="Ada Lovelace" />
<Button variant="primary" onclick={() => alert(`Hi ${name}`)}>Say hi</Button>
```

`prose.css` is optional and styles Markdown output inside `class="mica-prose"`. `fonts.css` loads Google Sans Flex and Google Sans Code on its own if you skip `base.css`; nothing is fetched from outside.

## Theming

The theme follows the system. Set `data-theme="light"` or `data-theme="dark"` on `<html>`, or on any element, to force one.

Actions use Material's primary color, a blue. Give your app its own color with `appAccent`, from a label hue such as `"teal"` or `"blue"`, or any CSS color:

```ts
import { appAccent } from "mica/foundations";

document.documentElement.style.cssText += appAccent("teal");
```

In your own CSS, use `--mica-*` variables, not raw colors or pixel values, so your screens follow the theme. The [guidelines](docs/guidelines.md) list every token and when to use it.

## Components

Import from `mica`, or from one group, such as `import { Button, Select } from "mica/inputs"`.

| Group                            | Components                                                                                                                                                                               |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mica/inputs`                    | AccentPicker, Button, Checkbox, ChipSet, Combobox, Field, FilterChip, RadioGroup, SegmentedControl, Select, Slider, Switch, TagField, TextField, ToggleButton, ToggleGroup               |
| `mica/datetime`                  | DateField, DayStrip, DurationPicker, HistoryStrip, MonthGrid, RelativeTime, TimeField, YearGrid                                                                                          |
| `mica/overlays`                  | CommandPalette, ConfirmDialog, Dialog, Menu, Popover, Sheet, Tooltip                                                                                                                     |
| `mica/layout`                    | Accordion, Card, CardDisclosure, PageHeader, Panel, SidePanel, Subhead                                                                                                                   |
| `mica/navigation`                | NavItem, NavSection, Sidebar, Switcher, TabBar, Tabs, `pageTransition`                                                                                                                   |
| `mica/lists`                     | Board, ColumnRow, DragHandle, ListColumns, ListDrag, ListGroup, ListRow, TreeRow                                                                                                         |
| `mica/display`                   | Badge, Highlight, Kbd, LinkChip, MediaThumbnail, Stat, StatusDot                                                                                                                         |
| `mica/feedback`                  | EmptyState, NewItemsPill, Skeleton, SkeletonRows, Toaster                                                                                                                                |
| `mica/charts`                    | BarList, CapacityMeter, EstimateBar, ProgressBar, ProgressCount, ProgressRing, SlotMeter, Sparkbars, WeekdayBars                                                                         |
| `mica/icons`                     | AppMark, Icon, IconChip, plus extra activity icons in `mica/icons/extra`                                                                                                                 |
| `mica/patterns`                  | ParentLine, PriorityIcon, StatusIcon, TimerBar, TimerToggle                                                                                                                              |
| `mica/foundations`, `mica/utils` | Color helpers, breakpoints, `appAccent`, and the formatting and matching helpers the components share                                                                                    |
| `mica/canvas`                    | CanvasSurface, CanvasItem, CanvasFrame, CanvasConnector, CanvasMinimap, CanvasToolbar, CanvasSelectionBar: opt-in, so import it from `mica/canvas`; the root `mica` import leaves it out |
| `mica/utils/snow`                | `snow()`, light snow behind a website, turned on and off by one file                                                                                                                     |

Every component has a page on the [docs site](https://nikhil-paleti.github.io/mica/) with a live demo in light and dark, example source to copy, a usage snippet and its props.

## Changing a component

Import components as they are, and change one from your app without copying it:

```svelte
<Button
  class={["save", { busy }]}
  data-testid="save"
  aria-describedby="save-hint"
  bind:ref={saveButton}
>
  Save
</Button>

<style>
  :global(.save) {
    background: teal;
  }
  :global(.save .mica-button-icon) {
    color: white;
  }
</style>
```

- Every component passes your attributes to its root (a field, to its input), takes `class` as a string, array or object, and binds `ref` to that element.
- mica's CSS sits in `@layer mica`, so any CSS of yours outside a layer wins over it, whatever the selector. If your app uses layers, declare `@layer mica, app;`.
- Inner parts have stable class names, `mica-<component>-<part>`, to style from outside.
- For bigger changes, copy the component's file into your app and edit it: each one is a single `.svelte` file on Bits UI.

## Docs site

The docs are at [nikhil-paleti.github.io/mica](https://nikhil-paleti.github.io/mica/), published from main. For AI agents, [llms.txt](https://nikhil-paleti.github.io/mica/llms.txt) lists every page as Markdown and [llms-full.txt](https://nikhil-paleti.github.io/mica/llms-full.txt) has every component's example, usage and props in one file.

To run the site locally, Docker is the only thing to install:

```sh
git clone https://github.com/Nikhil-Paleti/mica.git && cd mica
./dev.sh
```

Then open http://localhost:5173. It works on macOS, Linux and Windows (from a WSL 2 terminal with Docker Desktop's WSL integration on).

Written docs:

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, motion, accessibility and writing.
- [Interaction patterns](docs/patterns.md): creating things, navigation, empty states, confirmations and undo, forms, shortcuts.
- [Apple apps](docs/apple.md): how a native iPhone, iPad, Mac or Watch app looks, with Apple's parts and mica's colors and font.
- [Flutter apps](docs/flutter.md): mica's colors, font and shapes in a Flutter app.
- [Versioning](docs/versioning.md): what each kind of release may change, and how to pin and upgrade.
- [Changelog](CHANGELOG.md), with migration guides for [0.13](docs/migrating-to-0.13.md), [0.14](docs/migrating-to-0.14.md), [0.16](docs/migrating-to-0.16.md) and [0.22](docs/migrating-to-0.22.md).

## Logo

The hexagon in three layers lives in `src/logo/`. `mark` and `wordmark` take the text color; the `-accent` versions give each layer its own color.

```ts
import markUrl from "mica/logo/mark-accent.svg";
```

## Contributing

Everything runs through `./dev.sh` inside Docker: `./dev.sh verify` lints, typechecks, tests and builds, and every pull request runs it too. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the commands and the rules a component follows.

## Licence

[MIT](LICENSE). The bundled Google Sans Flex and Google Sans Code fonts are under the SIL Open Font License 1.1; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
