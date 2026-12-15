# Theming

Every color, size, radius, shadow and duration in mica is a `--mica-*` CSS variable in `mica/tokens.css`. Components use nothing else, so changing a token changes every component that uses it, and your own CSS can use the same tokens to match.

## Light and dark

The theme follows the system. To force one, set `data-theme` on `<html>`, or on any element to theme just that part of the page:

```html
<html data-theme="dark"></html>
<aside data-theme="light">Always light, whatever the page.</aside>
```

Each color token holds both values with `light-dark()`, so one variable works in both themes; the list below gives each.

## Your app's color

Actions (primary buttons, checked controls, focus) use a monochrome accent: near-black in light, near-white in dark. Each app also has its own color, `--mica-app-accent`, for its mark and for "you are here" marks such as the current nav item. It follows the monochrome accent until you set it. `appAccent` gives all four app accent tokens for a label hue such as `"teal"` or `"blue"`, whose shades are tuned for both themes, or for any CSS color, mixed but not checked for contrast:

```ts
import { appAccent } from "mica/foundations";

document.documentElement.style.cssText += appAccent("teal");
```

Set it on a wrapper instead of `<html>` to give one part of the page another color.

## Change a token

mica's CSS sits in `@layer mica`, and CSS outside a layer always wins over it. So set a token in your own CSS, wherever it loads, and every component follows:

```css
:root {
  --mica-radius-md: 8px;
  --mica-font-sans: "Inter", sans-serif;
}

.compact {
  --mica-control-md: 28px;
}
```

A token set on an element applies to everything inside it. If your app puts its own CSS in layers, declare mica's first: `@layer mica, app;`.

## Use tokens in your CSS

Use tokens, not raw colors or pixel sizes, so your screens follow the theme and match the components:

```css
.note {
  padding: var(--mica-space-3) var(--mica-space-4);
  border: var(--mica-line-width) solid var(--mica-line);
  border-radius: var(--mica-radius-md);
  background: var(--mica-bg-subtle);
  color: var(--mica-text-2);
  font: var(--mica-type-small);
}
```

The [guidelines](guidelines.md) say which token to use where.

## Every token

<!-- tokens -->

The docs site lists every token here, with its light and dark values, from [src/tokens.css](../src/tokens.css). On GitHub, read that file.
