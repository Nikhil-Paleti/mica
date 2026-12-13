<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/wordmark-dark.svg" />
    <img src=".github/wordmark-light.svg" alt="mica" height="40" />
  </picture>
</h1>

Shared design tokens, guidelines and Svelte 5 components for building apps. Components are built on [Bits UI](https://bits-ui.com), which mica installs with itself.

## Use in an app

```json
"mica": "github:Nikhil-Paleti/mica#v0.13.0"
```

```ts
import "mica/tokens.css";
import "mica/base.css"; // fonts, body, headings, code
import "mica/prose.css"; // Markdown text inside class="mica-prose"
import { Button, Dialog, Menu, Panel, Select, TextField } from "mica";
```

## Components

Twelve groups, plus shared helpers. Import from `mica`, or from one group:

```ts
import { Button, Select } from "mica/inputs";
```

| Import             | What's in it                                                               | Main exports                                                                                                                                                                                                                                                                                                                          |
| ------------------ | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `mica/foundations` | Color helpers and breakpoints (the tokens themselves are in `tokens.css`). | `appAccent`, `breakpoints`, `colorShades`, `colorValue`, `labelHues`, `media`, `stateTones`                                                                                                                                                                                                                                           |
| `mica/inputs`      | Buttons, toggles, choice controls and text entry.                          | `Button`, `Checkbox`, `Combobox`, `Field`, `RadioGroup`, `SegmentedControl`, `Select`, `Slider`, `Switch`, `TagField`, `TextField`, `ToggleButton`, `ToggleGroup`                                                                                                                                                                     |
| `mica/datetime`    | Dates, times, durations and calendar grids.                                | `DateField`, `DayStrip`, `DurationPicker`, `HistoryStrip`, `MonthGrid`, `RelativeTime`, `TimeField`, `YearGrid`                                                                                                                                                                                                                       |
| `mica/overlays`    | Dialogs, sheets, popovers, tooltips, menus and the command palette.        | `CommandPalette`, `Dialog`, `Menu`, `Popover`, `Sheet`, `Tooltip`                                                                                                                                                                                                                                                                     |
| `mica/layout`      | Panels, cards, split views, headers and disclosures.                       | `Accordion`, `Card`, `CardDisclosure`, `PageHeader`, `Panel`, `SidePanel`, `SplitView`, `Subhead`                                                                                                                                                                                                                                     |
| `mica/navigation`  | Sidebars, nav items and tabs.                                              | `NavItem`, `NavSection`, `Sidebar`, `TabBar`, `Tabs`                                                                                                                                                                                                                                                                                  |
| `mica/lists`       | Rows, grouped and column lists, trees and boards.                          | `Board`, `ColumnRow`, `DragHandle`, `ListColumns`, `ListGroup`, `ListRow`, `TreeRow`                                                                                                                                                                                                                                                  |
| `mica/display`     | Badges, keys, stats, status dots, media and highlights.                    | `Badge`, `Highlight`, `Kbd`, `MediaThumbnail`, `Stat`, `StatusDot`                                                                                                                                                                                                                                                                    |
| `mica/feedback`    | Toasts, empty states, skeletons and new-item pills.                        | `EmptyState`, `NewItemsPill`, `Skeleton`, `SkeletonRows`, `Toaster`                                                                                                                                                                                                                                                                   |
| `mica/charts`      | Progress, meters and small bar charts.                                     | `BarList`, `CapacityMeter`, `EstimateBar`, `ProgressBar`, `ProgressCount`, `ProgressRing`, `SlotMeter`, `Sparkbars`, `WeekdayBars`                                                                                                                                                                                                    |
| `mica/icons`       | Icons, icon chips and app marks.                                           | `AppMark`, `Icon`, `IconChip`                                                                                                                                                                                                                                                                                                         |
| `mica/icons/extra` | Extra icons for activities and hobbies, added with `addIcons(extraIcons)`. | `extraIcons`, `extraIconNames`                                                                                                                                                                                                                                                                                                        |
| `mica/patterns`    | Patterns for tracked items: status, priority, parent line and timers.      | `ParentLine`, `PriorityIcon`, `StatusIcon`, `TimerBar`, `TimerToggle`                                                                                                                                                                                                                                                                 |
| `mica/utils`       | Small helpers the components share, for apps that need them too.           | `addDays`, `addMinutes`, `addMonths`, `containKeys`, `edge`, `findMarks`, `formatDate`, `formatDuration`, `formatInstant`, `formatRelative`, `formatTime`, `fromISODate`, `match`, `monthGrid`, `parseDuration`, `parseTime`, `portal`, `rank`, `splitMarks`, `step`, `themeHere`, `tidyMarks`, `toInstant`, `toISODate`, `typeahead` |

Run `./dev.sh` to browse them all, with usage and props for each (see [Develop](#develop)).

## Logo

The cleaved hexagon, in `src/logo/`. `mark` and `wordmark` take the text color (`currentColor`); the `-accent` versions add the blue plate. `favicon.svg` carries its own colors and follows the system theme.

```ts
import markUrl from "mica/logo/mark-accent.svg";
```

## Docs

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, components, motion, accessibility, writing.
- [Interaction patterns](docs/patterns.md): creating things, navigation, page headers, empty states, confirmations and undo, keyboard shortcuts.
- [Versioning](docs/versioning.md): how apps pin a version and how releases are cut.
- [Migrating to 0.13](docs/migrating-to-0.13.md): every rename, deprecation, visual and behaviour change in 0.13, by group.
- [Changelog](CHANGELOG.md)

## Develop

Everything runs in Docker through one script; nothing is installed on your machine except Docker.

```sh
./dev.sh          # docs site with every component at http://localhost:5173
./dev.sh verify   # lint, typecheck, test and build
./dev.sh shots    # screenshot every component, light, dark and at phone width, into shots/
./dev.sh help     # the other commands (lint, check, test, build, format, npm, shell)
```

The docs site groups the components as `src/` does, in twelve groups. Each group has a page with all its components live, light and dark side by side, and each component has its own page with a usage snippet and a table of its props, read from the component's own `Props` type and JSDoc. The bar switches to one theme or to 375px phone panes, and the URL keeps the choice: `?g=inputs` shows a group, `?c=select&theme=dark&w=phone` only Select, dark, at phone width. New components get a demo in `demo/gallery/` and a line in its group in `demo/gallery/registry.ts`; a test fails until they do.

`MICA_PORT=5180 ./dev.sh` serves on another port.

### On Windows

Run `./dev.sh` from a WSL 2 terminal, with Docker Desktop's WSL integration turned on (or Docker Engine installed inside WSL). Then open http://localhost:5173 in your Windows browser.

- Clone into your WSL home (`~/`), not a Windows drive (`/mnt/c/...`). It is much faster there. On a Windows drive it still works, and `./dev.sh` turns on polling so edits reload.
- The repo checks out with LF line endings everywhere (see `.gitattributes`), so `./dev.sh` runs even if Git on Windows converts line endings elsewhere.
- If the Windows browser can't reach localhost, run `MICA_HOST=0.0.0.0 ./dev.sh`. That also lets other machines on your network open it, so use it only on a network you trust.

mica ships source, not a build. Components use only the TypeScript that Svelte 5 strips on its own, so any Svelte 5 + Vite app can compile them without extra setup.

## Licence

MIT, see [LICENSE](LICENSE). The bundled Geist and Geist Mono fonts are under the SIL Open Font License 1.1; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
