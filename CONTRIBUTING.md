# Contributing to mica

Thanks for helping. This page covers how to run mica, the rules a component follows, and what a pull request needs.

## Run it

Everything runs in Docker through one script, `./dev.sh`, so Docker is the only thing to install. Node and npm run inside the image too; don't install them on your machine for mica.

```sh
./dev.sh                # docs site with every component at http://localhost:5173
./dev.sh verify         # lint, typecheck, test and build: run before every PR
./dev.sh format         # format every file with Prettier
./dev.sh lint           # check formatting only
./dev.sh check          # svelte-check; fails on any warning
./dev.sh test           # vitest
./dev.sh build          # build the docs site
./dev.sh shots [id...]  # screenshot components, light, dark and at phone width, into shots/
./dev.sh readme         # redraw the README's showcase pictures in .github/assets/
./dev.sh flutter        # check the Flutter package: format, analyze, test
./dev.sh npm ...        # any npm command, such as ./dev.sh npm install some-package
./dev.sh shell          # a shell inside the image
./dev.sh help           # this list
```

- `MICA_PORT=5180 ./dev.sh` serves on another port.
- Behind a proxy that re-signs TLS, set `NODE_EXTRA_CA_CERTS` to its CA file; npm inside the image trusts it too.
- On Windows, run `./dev.sh` from a WSL 2 terminal with Docker Desktop's WSL integration turned on (or Docker Engine inside WSL), then open http://localhost:5173 in your Windows browser. Clone into your WSL home (`~/`), not a Windows drive (`/mnt/c/...`): it is much faster. On a Windows drive it still works, and `./dev.sh` turns on polling so edits reload. If the Windows browser can't reach localhost, run `MICA_HOST=0.0.0.0 ./dev.sh`, on a network you trust only, since that lets other machines open it too.
- The repo checks out with LF line endings everywhere (see `.gitattributes`).

## Where things live

- `src/<group>/`: components and helpers, in twelve groups (foundations, inputs, datetime, overlays, layout, navigation, lists, display, feedback, charts, icons, patterns) plus `utils`, and the opt-in `canvas`. Each group has an `index.ts`; `src/index.ts` re-exports every group but `canvas`, which apps import from `mica/canvas` alone so the rest carry none of its code.
- `src/tokens.css`, `base.css`, `fonts.css`, `prose.css`: the CSS apps import.
- `swift/` and `Package.swift`: the colors and the font as a Swift package, for [Apple apps](docs/apple.md#in-your-app). `./dev.sh theme` writes `swift/Palette.swift` from the CSS; don't edit it by hand.
- `flutter/`: the colors, font and shapes as a Dart package, for [Flutter apps](docs/flutter.md). `./dev.sh theme` writes `flutter/lib/src/palette.dart` from the CSS; don't edit it by hand.
- `demo/showcase/`: the sheet of mica components that the README pictures show, with no app around them. Redraw the pictures with `./dev.sh readme` after a change that shows there.
- `demo/`: the docs site. One demo per component in `demo/gallery/*Demo.svelte`, listed in its group in `demo/gallery/registry.ts`. The props tables are read from each component's `Props` type and JSDoc.
- `docs/`: the [guidelines](docs/guidelines.md), [interaction patterns](docs/patterns.md), [Apple apps](docs/apple.md), [Flutter apps](docs/flutter.md), [versioning](docs/versioning.md) and migration guides.

## How a component is written

The [guidelines](docs/guidelines.md) are the rules for how mica looks and behaves; read them before adding or changing a component. In short:

- **General, not for one app.** Add a component when an app needs it, but name and shape it so any app can use it. No app names, ids or data in components, demos, tests or docs.
- **Follow the existing components.** Same structure, same prop names for the same ideas (`label`, `hideLabel`, `description`, `error`, `size`, `Option<T>` for choices; `value`, `planned`, `max`, `limit` for meters), same look.
- **Tokens only.** Colors, spacing, sizes, radii, shadows, type and motion come from `--mica-*` variables in `tokens.css`. No raw hex, pixel sizes or font stacks; a new value gets a token, with a light and a dark value for colors. Tests check that every token a component uses exists.
- **Light and dark.** Check both themes, and contrast in both (4.5:1 for text, 3:1 for icons and focus rings).
- **A public root class.** Every exported component's root has the class `mica-<kebab-name>` (a test checks it). Use `.mica-visually-hidden` for text only screen readers need.
- **Attributes pass through.** Extra attributes (`id`, `data-*`, `aria-*`, handlers and the rest) go to the element with the root class; a field passes them to its native input instead. `attributes.test.ts` renders every exported component with extra attributes and fails if they don't arrive.
- **Built on Bits UI** for anything interactive that Bits UI covers; native inputs, checkboxes and buttons stay native, styled by mica.
- **Keyboard and screen readers.** Every action works from the keyboard, focus is visible, and everything has a name.
- **Words are replaceable.** Built-in English words go in a `labels` prop (merged over the English defaults with `withLabels`, keys and defaults listed in its JSDoc); numbers and dates follow `locale`.
- **Motion** uses the duration tokens in CSS, and `motionSafe` or `motionDuration` from `mica/utils` in script, so reduced motion is respected.
- **Safe on the server.** Don't read `window`, `document` or `navigator` while rendering; read them after mount. A test renders every component with `svelte/server`.
- **Icons** come from `Icon`; a new one is added to mica's set from Google's Material Symbols (Outlined, weight 400, grade 0, 24px optical size), with its outlined and filled paths, never from a second icon library.
- **Documented props.** Every prop is in the component's `Props` type with a JSDoc line; that is what the docs site shows.
- **Renames don't break.** To rename or remove a prop, type, class, CSS variable, token or export, keep the old name working as a deprecated alias (JSDoc `@deprecated` naming the new one; for props, accept both and prefer the new) for at least one minor release. See [versioning](docs/versioning.md).

## Pull requests

- **Small.** One change per PR: a fix, a prop, a component. Split bigger work into a few PRs that each make sense alone.
- **Tests.** Add or update tests for what you change, next to the component (`Name.test.ts`). Every exported component needs a test that renders it and a demo that draws it; tests fail until both exist.
- **Demo.** A new component gets a demo in `demo/gallery/` and a line in its group in `demo/gallery/registry.ts`. Check it with `./dev.sh` (or `./dev.sh shots <id>`) in light, dark and at phone width.
- **Changelog.** Add a line for anything someone using mica would notice under `## Unreleased` at the top of `CHANGELOG.md` (add the heading if it isn't there). Mark anything that breaks with **Breaking**.
- **Green checks.** Run `./dev.sh verify` and say in the PR that it passed. After a change in `flutter/`, run `./dev.sh flutter` too. GitHub runs `./dev.sh verify` on every pull request that isn't a draft, as the CI check. `./dev.sh format` fixes formatting.
- **Describe it plainly**: what was wrong, what changes for someone using mica, and how you did it. The pull request template has the sections.

## Reporting bugs and asking for features

Open an issue with the bug or feature template. For a bug, the smallest steps that show it, what you expected and the mica version help most.
