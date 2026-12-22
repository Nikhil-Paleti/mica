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

mica's colors are Material 3's color roles, made from one seed color by Google's [material-color-utilities](https://github.com/material-foundation/material-color-utilities), light and dark. mica's own seed is `#0b57d0`. The scheme is Material's default, Tonal Spot, with nothing changed: buttons and links are a softer tone of the seed, and the page, surfaces, lines and text carry a faint tint of it. Give your app its own by printing its scheme and pasting it into your app's CSS:

```sh
./dev.sh theme '#12a594'
```

That prints a `:root, [data-theme] { … }` block with every role (`--mica-primary`, `--mica-secondary-container`, `--mica-surface-container-high` and the rest), the gray scale and the priority grays. Your CSS sits outside mica's layer, so it wins wherever it loads.

The roles, as Material uses them: **primary** for filled buttons, checked controls and links; **secondary-container** for selected and current items, such as the current nav item; **surface** for the page and its five **containers**, lowest to highest, for what sits on it; **on-surface** for text and **on-surface-variant** for secondary text and icons; **outline** for field and control borders and **outline-variant** for dividers.

`--mica-app-accent` and `appAccent()` still work for an app's mark and "you are here" marks, but with a seed of your own most apps leave them alone.

## Ready-made accents

`mica/accents.css` has eight schemes to choose from: blue, violet, magenta, red, orange, yellow, green and cyan. Each takes its buttons, links and everything else colored from Material's default scheme, as your own seed does above. The page, surfaces, lines and text are plain gray instead of tinted, on pure white in light mode and pure black in dark, which reads better and suits OLED screens. It is optional (1.8 KB zipped), and an app that doesn't load it or names no accent keeps the colors it has. Load it beside `tokens.css` and name one on `<html>`:

```ts
import "mica/accents.css";
```

```html
<html data-mica-accent="violet"></html>
```

`accents` from `mica/foundations` lists the names, for a picker or for a random one on every load. Set a random one from an inline script in `<head>`, so it is there before anything is drawn. In Astro:

```astro
---
import "mica/accents.css";
import { accents } from "mica/foundations";
---

<script is:inline define:vars={{ accents }}>
  document.documentElement.dataset.micaAccent =
    accents[Math.floor(Math.random() * accents.length)];
</script>
```

Without JavaScript the page keeps the accent in its HTML, or mica's own tinted blue if it names none, so name one there too. Astro's `<ClientRouter />` swaps the attributes of `<html>` on each page change, so carry the accent over:

```js
document.addEventListener("astro:before-swap", ({ newDocument }) => {
  newDocument.documentElement.dataset.micaAccent =
    document.documentElement.dataset.micaAccent;
});
```

To match a phone browser's bar to the page, give the page a `<meta name="theme-color">` and set it from an inline script at the end of `<body>` (with `<ClientRouter />`, mark that script `data-astro-rerun`):

```js
document.querySelector("meta[name=theme-color]").content = getComputedStyle(
  document.body,
).backgroundColor;
```

Blue has the same buttons and links as mica's own colors. Label colors stay as they are. In dark mode red's buttons look much like Delete's, so leave red out of an app that deletes things. Try them all on the [Accents page](https://nikhil-paleti.github.io/mica/foundations/accents/).

## App frame

For an app with a sidebar, put `.mica-frame` (from `base.css`) on the element that holds the `Sidebar` and the pages, and put each page in a `Panel`. The frame fills the screen with `--mica-frame`, sets the panels in with `--mica-frame-gap` (8px) around and between them and rounds them to 16px, and the Sidebar sits on the frame with no fill or edge. Below the `sm` breakpoint the panels go edge to edge.

```svelte
<div class="mica-frame">
  <Sidebar>…</Sidebar>
  <Panel padded={false} label="Today" style="flex: 1">
    <PageHeader title="Today" description="Sunday, December 20" size="lg" />
    …
  </Panel>
  <Panel padded={false} label="Task" style="width: 360px">…</Panel>
</div>
```

For a side panel that opens and closes, like a task's detail, put a `SplitView` straight in the frame with the page's Panel inside it. While docked, its `SidePanel` is a Panel of its own on the frame, with the frame gap between it and the page and the drag handle in that gap; on narrower screens it opens as a Sheet, as anywhere else.

```svelte
<div class="mica-frame">
  <Sidebar>…</Sidebar>
  <SplitView>
    <Panel padded={false} label="Today" style="flex: 1">…</Panel>
    {#snippet panel()}
      <SidePanel bind:open title="Draft the launch post">…</SidePanel>
    {/snippet}
  </SplitView>
</div>
```

On phones an app shows its places in a `TabBar` instead of the Sidebar. Put the TabBar straight in the frame, after the pages: the frame then stacks the pages over it, and the bar sits on the frame in the layout, clear of the home indicator, instead of floating over the last rows. Render it only on phones, since the frame stacks whenever it holds one. The page's Panel then fades out over its last `--mica-frame-fade` (24px) above the bar instead of being cut at it; give whatever scrolls in the page that much bottom padding, so its last row scrolls clear of the fade.

```svelte
<div class="mica-frame">
  {#if !phone}<Sidebar>…</Sidebar>{/if}
  <Panel padded={false} label="Today" style="flex: 1">…</Panel>
  {#if phone}<TabBar {tabs} bind:value />{/if}
</div>
```

`PageHeader size="lg"` gives a page its large title, lined up with the rows under it, and `StatusIcon`'s `priority` tints a row's ring. To make the frame dark in light mode too, theme the frame and the panels apart:

```svelte
<div class="mica-frame" data-theme="dark">
  <Sidebar>…</Sidebar>
  <Panel data-theme="light">…</Panel>
</div>
```

Menus and popovers open in the page's theme, so ones opened from that sidebar stay light.

## Change a token

mica's CSS sits in `@layer mica`, and CSS outside a layer always wins over it. So set a token in your own CSS, wherever it loads, and every component follows:

```css
:root,
[data-theme] {
  --mica-radius-md: 8px;
  --mica-font-sans: "Inter", sans-serif;
}

.compact {
  --mica-control-md: 28px;
}
```

A token set on an element applies to everything inside it. Set app-wide tokens on `:root, [data-theme]`, as above: mica sets its tokens again on every `[data-theme]` element, so a dark sidebar or a light dialog in the other theme gets its own colors, and a token set on `:root` alone would not reach inside one. If your app puts its own CSS in layers, declare mica's first: `@layer mica, app;`.

## Scrollbars

`base.css` gives the page and every scrolling area Material 3's thin scroll bar: a round 4px thumb in `--mica-outline` at 70%, on a clear track with no arrows. The thumb gets stronger under the pointer and while you drag it. It follows your app's colors. Four tokens set it, on `:root, [data-theme]` for the whole app or on any element for the bars inside it:

```css
:root,
[data-theme] {
  --mica-scrollbar-thumb: rgb(0 144 255 / 35%);
  --mica-scrollbar-thumb-hover: rgb(0 144 255 / 60%);
}

.code-view {
  --mica-scrollbar-width: auto; /* the browser's full-width bar */
}

.carousel {
  --mica-scrollbar-width: none; /* hidden; it still scrolls */
}
```

`--mica-scrollbar-track` sets the track. Chrome, Edge and Safari draw this bar, always visible, in a strip 8px wide so a mouse can grab it. Firefox can't: it draws its own thin bar in the same colors. Phones and tablets keep their own bars, and so does high contrast.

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
