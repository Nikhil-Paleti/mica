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

mica's colors are Material 3's color roles, made from one seed color by Google's [material-color-utilities](https://github.com/material-foundation/material-color-utilities), light and dark. mica's own seed is `#0b57d0`. Everything colored is Material's default scheme, Tonal Spot, unchanged: buttons and links are a softer tone of the seed. The page is mica's own, closer to Google's websites than to its apps: close to white in light mode and close to black in dark, with a faint tint of the button color's own hue that is equally strong for every color, and text on it at about 17:1. Give your app its own by printing its scheme and pasting it into your app's CSS:

```sh
./dev.sh theme '#12a594'
```

That prints a `:root, [data-theme] { … }` block with every role (`--mica-primary`, `--mica-secondary-container`, `--mica-surface-container-high` and the rest), the gray scale and the priority grays. Your CSS sits outside mica's layer, so it wins wherever it loads.

The roles, as Material uses them: **primary** for filled buttons, checked controls and links; **secondary-container** for selected and current items, such as the current nav item; **surface** for the page and its five **containers**, lowest to highest, for what sits on it; **on-surface** for text and **on-surface-variant** for secondary text and icons; **outline** for field and control borders and **outline-variant** for dividers.

`--mica-app-accent` and `appAccent()` still work for an app's mark and "you are here" marks, but with a seed of your own most apps leave them alone.

## Ready-made accents

`mica/accents.css` has eight schemes to choose from: blue, violet, magenta, red, orange, yellow, green and cyan. Each is made the same way as your own seed's, above. It is optional (3.4 KB zipped), and without it nothing changes. Load it beside `tokens.css` and name one on `<html>`:

```ts
import "mica/accents.css";
```

```html
<html data-mica-accent="violet"></html>
```

`accents` from `mica/foundations` lists the names, for a new one every day. The daily color is for websites only. Apps keep one color, or [let people pick](#let-people-pick). Set the day's color from an inline script in `<head>`, so it is there before anything is drawn. In Astro:

```astro
---
import "mica/accents.css";
import { accents } from "mica/foundations";
---

<script is:inline define:vars={{ accents }}>
  // Changes at the visitor's midnight. Steps of 5 mix the order, and all
  // eight accents come up before one repeats.
  const now = new Date();
  const day =
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5;
  document.documentElement.dataset.micaAccent =
    accents[(day * 5) % accents.length];
</script>
```

Without JavaScript the page keeps the accent in its HTML, or mica's own blue if it names none. Astro's `<ClientRouter />` swaps the attributes of `<html>` on each page change, so carry the accent over:

```js
document.addEventListener("astro:before-swap", ({ newDocument }) => {
  newDocument.documentElement.dataset.micaAccent =
    document.documentElement.dataset.micaAccent;
});
```

The page is so close to white or black in every accent that one pair of colors matches a phone browser's bar to all of them (with a light and dark button of your own, set both from it):

```html
<meta
  name="theme-color"
  content="#fbfcff"
  media="(prefers-color-scheme: light)"
/>
<meta
  name="theme-color"
  content="#0f1116"
  media="(prefers-color-scheme: dark)"
/>
```

Blue is mica's own scheme. Label colors stay as they are. In dark mode red's buttons look much like Delete's, so leave red out of an app that deletes things. Try them all on the [Accents page](https://nikhil-paleti.github.io/mica/foundations/accents/).

### Let people pick

`AccentPicker` is a row of the eight colors for your app's settings. It only reports the choice; your app applies it and remembers it:

```svelte
<script lang="ts">
  import { AccentPicker, type Accent } from "mica";

  let { accent }: { accent: Accent } = $props();

  function save(accent: Accent) {
    document.documentElement.dataset.micaAccent = accent;
    localStorage.setItem("accent", accent);
  }
</script>

<AccentPicker label="Color" value={accent} onchange={save} />
```

Load `mica/accents.css` where your app starts, not with the settings page, and set the saved color in `<head>`, before anything is drawn, so the page never flashes blue. If your server knows the color, write the attribute into its HTML instead.

```html
<script>
  document.documentElement.dataset.micaAccent =
    localStorage.getItem("accent") ?? "blue";
</script>
```

For a color per workspace, save each under its workspace, read the open one's in `<head>`, and set `data-mica-accent` again when the person switches.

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

Give the Sidebar `bind:collapsed` and it gets a menu button that shrinks it to a rail of icons, and the pages take the room. Keep the value in the app to remember it or to give it a key. `brand` holds the app's logo and name beside that button, and `header` and `footer` get `collapsed`, to draw their buttons as icons alone. Sections marked `secondary` wait for the wide sidebar.

```svelte
<Sidebar bind:collapsed>
  {#snippet brand()}Acme{/snippet}
  {#snippet header(collapsed)}
    {#if collapsed}
      <Button label="New">
        {#snippet icon()}<Icon name="plus" />{/snippet}
      </Button>
    {:else}
      <Button>New</Button>
    {/if}
  {/snippet}
  <NavSection label="Places">…</NavSection>
  <NavSection title="Projects" secondary>…</NavSection>
</Sidebar>
```

For a side panel that opens and closes, like a task's detail, put a `SplitView` straight in the frame with the page's Panel inside it. While docked, its `SidePanel` is a Panel of its own on the frame, with the frame gap between it and the page and the drag handle in that gap; on narrower screens it opens as a Sheet, as anywhere else. To let people bring a closed one back, show a `ghost` Button with the `panel-open` icon in the `PageHeader` while it is closed.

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

## Holiday themes

One line puts mica's holiday themes on a website or an app, before `</head>`:

```html
<script
  type="module"
  src="https://nikhil-paleti.github.io/mica/holiday/v1.js"
></script>
```

What runs, and on which days, is set in mica alone. A change merged here reaches every site within minutes of the docs site's build, with no version to move to and nothing to deploy. A change that would break a site goes in a `v2` file, and `v1` stays as it is. The `v1` is that file's version, not mica's.

If your page has a Content-Security-Policy, add the file to `script-src`. Nothing else is needed:

```
script-src 'self' https://nikhil-paleti.github.io/mica/holiday/v1.js
```

A site that loads this file runs whatever mica's `main` holds, so leave it off pages that must not run code from elsewhere, such as a sign-in page.

### Snow

Every year from the Monday of Black Friday's week through January 10, by the visitor's clock, light snow falls and piles up along the bottom of the window around a snowman, a penguin, a fox and a polar bear. It lies over the page and its panels, but blended, so text shows through, and it takes no clicks. A character ducks into the snow while text, a picture or a control is where it stands, which is often on a phone. Visitors who ask for less motion get a still pile and nothing falling.

`on` in [`snow.json`](../snow.json) turns it off everywhere: edit it on GitHub, on `main`. `lastDay` is only for sites still on 0.23.15, which stop after that day.

`snow()` from `mica/utils/snow` does the same from the installed package, reading `on` as the page loads. Use the line above or `snow()`, not both. For a switch of your own, pass its address: `snow("/snow.json")`.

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
