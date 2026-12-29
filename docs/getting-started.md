# Getting started

mica is a design system for Svelte 5 apps: CSS design tokens, [guidelines](guidelines.md) and more than seventy components built on [Bits UI](https://bits-ui.com). This page takes an app from nothing to its first mica screen.

## Install

You need Svelte 5 and a bundler that compiles `.svelte` files, such as SvelteKit or Vite with `@sveltejs/vite-plugin-svelte`. mica installs from a GitHub tag; it is not on the npm registry.

```sh
npm install github:Nikhil-Paleti/mica#v0.23.16
```

mica ships its source, so there is nothing else to set up. Pin a tag, never a branch; [versioning](versioning.md) says what each kind of release can change.

## Import the styles once

Where your app starts (`src/routes/+layout.svelte` in SvelteKit, `main.ts` in Vite):

```ts
import "mica/tokens.css"; // every --mica-* variable: colors, spacing, type, radii, shadows
import "mica/base.css"; // page, text, headings, code; loads the bundled fonts
```

Add `import "mica/prose.css"` if you show Markdown output; it styles anything inside `class="mica-prose"`. Fonts are bundled, so nothing is fetched from outside.

## Use a component

Import from `mica`, or from one group such as `mica/inputs`:

```svelte
<script lang="ts">
  import { Button, TextField } from "mica";

  let name = $state("");
</script>

<TextField label="Name" bind:value={name} placeholder="Ada Lovelace" />
<Button variant="primary" onclick={() => alert(`Hi ${name}`)}>Say hi</Button>
```

Every component has a page on the docs site with a live demo, a usage snippet and its props.

## Light, dark and your app's color

The theme follows the system. Set `data-theme="light"` or `data-theme="dark"` on `<html>`, or on any element, to force one.

Actions use Material's primary color, a blue. Give your app its own color with `appAccent`, from a label hue such as `"teal"` or any CSS color:

```ts
import { appAccent } from "mica/foundations";

document.documentElement.style.cssText += appAccent("teal");
```

In your own CSS, use the `--mica-*` variables, not raw colors or pixel sizes, so your screens follow the theme.

## Change a component

Change a component from your app without copying it:

- It passes your attributes (`data-*`, `aria-*`, handlers) to its root element (a field, to its input), takes `class` as a string, array or object, and binds `ref` to that element.
- mica's CSS sits in `@layer mica`, so any CSS of yours outside a layer wins over it, whatever the selector. If your app uses layers, declare `@layer mica, app;`.
- Inner parts have stable class names, `mica-<component>-<part>`, to style from outside.

```svelte
<Button class="save" data-testid="save">Save</Button>

<style>
  :global(.save .mica-button-icon) {
    color: var(--mica-accent);
  }
</style>
```

Because your CSS wins, a global reset such as `button { border: 0; background: none }` would strip mica's buttons too. Put resets in a layer that comes first, `@layer reset, mica;`, or scope them to your own markup.

For bigger changes, copy the component's `.svelte` file into your app and edit it.

## Next

- [Guidelines](guidelines.md): the rules for type, color, layout, motion, accessibility and writing.
- [Interaction patterns](patterns.md): where actions go and how they behave.
- [Apple apps](apple.md): Flutter on iPhone and Mac, and mica's colors and font in a Watch app.
- [Flutter apps](flutter.md): mica's colors, font and shapes in a Flutter app.
