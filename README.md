<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/wordmark-dark.svg" />
    <img src=".github/wordmark-light.svg" alt="mica" height="40" />
  </picture>
</h1>

Shared design tokens, guidelines and Svelte 5 components for my apps (slate, tessera, the website and whatever comes next).

## Use in an app

```json
"mica": "github:Nikhil-Paleti/mica#v0.4.0"
```

```ts
import "mica/tokens.css";
import "mica/base.css"; // fonts, body, headings, code
import "mica/prose.css"; // Markdown text inside class="mica-prose"
import { Button, Dialog, Menu, Panel, Select, TextField } from "mica";
```

## Logo

The cleaved hexagon, in `src/logo/`. `mark` and `wordmark` take the text color (`currentColor`); the `-accent` versions add the blue plate. `favicon.svg` carries its own colors and follows the system theme.

```ts
import markUrl from "mica/logo/mark-accent.svg";
```

## Docs

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, components, motion, accessibility, writing.
- [Interaction patterns](docs/patterns.md): creating things, navigation, page headers, empty states, confirmations and undo, keyboard shortcuts.
- [Versioning](docs/versioning.md): how apps pin a version and how releases are cut.
- [Changelog](CHANGELOG.md)

## Develop

```sh
npm install
npm run dev     # playground with every component, light and dark
npm run check   # svelte-check, warnings fail
npm run lint    # prettier
npm test        # vitest
```

mica ships source, not a build. Components use only the TypeScript that Svelte 5 strips on its own, so any Svelte 5 + Vite app can compile them without extra setup.
