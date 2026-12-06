# mica

Shared design tokens, guidelines and Svelte 5 components for my apps (slate, tessera, the website and whatever comes next).

## Docs

- [Guidelines](docs/guidelines.md): principles, tokens, themes, layers, components, motion, accessibility, writing.

## Develop

```sh
npm install
npm run dev     # playground with every component, light and dark
npm run check   # svelte-check, warnings fail
npm run lint    # prettier
npm test        # vitest
```

mica ships source, not a build. Components use only the TypeScript that Svelte 5 strips on its own, so any Svelte 5 + Vite app can compile them without extra setup.
