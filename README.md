# mica

Shared design tokens, guidelines and Svelte 5 components for my apps (slate, tessera, the website and whatever comes next).

## Use in an app

```json
"mica": "github:Nikhil-Paleti/mica#v0.1.0"
```

```ts
import "mica/tokens.css";
import "mica/base.css"; // fonts, body, headings, code
import { Select, Menu, Panel } from "mica";
```

## Docs

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, components, motion, accessibility, writing.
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
