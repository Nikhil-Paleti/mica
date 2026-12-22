# Migrating to 0.22

0.22 moves mica onto Material 3: its color roles from one seed color, its type scale in Google Sans Flex (Roboto Flex on phones), its corner scale, elevation, state layers, focus ring and motion, Material Symbols icons, and Material's component specs. Every prop, component, class and export keeps its name, and every older token keeps working as an alias, so an app builds unchanged. What changes is how it looks, and a few sizes that layouts may feel.

Upgrade by changing the tag to `v0.22.3` and running `npm install`, then work through these steps.

## 1. Give the app its seed color

mica's colors now come from one seed. mica's own is `#0b57d0`. Pick yours and paste its scheme into your app's CSS (it sits outside mica's layer, so it wins):

```sh
./dev.sh theme '#12a594'   # in mica's repo, prints a :root, [data-theme] { … } block
```

`appAccent()` and `--mica-app-accent` still work, but with a seed of your own you can usually drop them.

## 2. Check what used `--mica-surface`

`--mica-surface` was a card's or field's fill (white in light mode). It is now Material's surface, the page. mica's own cards and fields have moved to the containers. Where your CSS uses `--mica-surface` for something that should stand off the page, use a container:

- a card or tile: `--mica-surface-container-low` (with `--mica-elevation-1`), or `--mica-surface-container-lowest` for white in light mode
- a field or control: transparent, with a `--mica-outline` border

The rename script below lists every file that uses it.

## 3. Move your own CSS to the Material names (before 0.23)

The older names (`--mica-text`, `--mica-text-2`, `--mica-line`, `--mica-accent`, `--mica-radius-md`, `--mica-type-body`, `--mica-shadow-card`, `--mica-ease` and the rest) are deprecated aliases that work through 0.22.x and are removed in 0.23.0, as with every rename. To move your app's CSS, Svelte and TypeScript over in one go:

```sh
node node_modules/mica/scripts/migrate-0.22.mjs src --dry   # list what changes
node node_modules/mica/scripts/migrate-0.22.mjs src         # rewrite in place
```

| Older name                                                                   | Material 3 name                                                                                     |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `--mica-text`                                                                | `--mica-on-surface`                                                                                 |
| `--mica-text-2`, `--mica-text-3`                                             | `--mica-on-surface-variant`                                                                         |
| `--mica-bg`                                                                  | `--mica-surface`                                                                                    |
| `--mica-bg-subtle`                                                           | `--mica-surface-container-low`                                                                      |
| `--mica-raised`                                                              | `--mica-surface-container`                                                                          |
| `--mica-muted`                                                               | `--mica-surface-container-high`                                                                     |
| `--mica-line`                                                                | `--mica-outline-variant`                                                                            |
| `--mica-line-strong`                                                         | `--mica-outline`                                                                                    |
| `--mica-accent`, `--mica-on-accent`                                          | `--mica-primary`, `--mica-on-primary`                                                               |
| `--mica-accent-soft`, `--mica-accent-text`                                   | `--mica-secondary-container`, `--mica-on-secondary-container`                                       |
| `--mica-danger`, `-solid`, `-text`, `-soft`                                  | `--mica-error`, `--mica-error-container`                                                            |
| `--mica-radius-xs`, `-sm` / `-md` / `-lg`, `-xl` / `-2xl` / `-3xl` / `-full` | `--mica-shape-extra-small` / `-small` / `-medium` / `-large` / `-extra-large` / `-full`             |
| `--mica-type-caption`, `-small`, `-body`, `-body-lg`, `-label`               | `--mica-type-body-small`, `-body-medium`, `-body-medium`, `-body-large`, `-label-large`             |
| `--mica-type-h4`, `-h3`, `-h2`, `-h1`, `-display`                            | `--mica-type-title-medium`, `-title-large`, `-headline-small`, `-headline-medium`, `-display-small` |
| `--mica-shadow-card`, `--mica-shadow-popover`                                | `--mica-elevation-1`, `--mica-elevation-2`                                                          |
| `--mica-ease`, `-ease-out`, `-ease-in`                                       | `--mica-easing-standard`, `-standard-decelerate`, `-standard-accelerate`                            |
| `--mica-duration-fast`, `-base`, `-slow`                                     | `--mica-duration-short2`, `-short3`, `-short4`                                                      |

A Material type role is a font shorthand without letter spacing; set `letter-spacing: var(--mica-tracking-<role>)` beside it.

## 4. Check sizes that grew

Material's components are roomier than mica's were. Check screens that sit tight:

- **Text:** body text is 14px (was 13 to 14), list row titles 16px, secondary text 14px in a darker gray.
- **Fields:** TextField, Select, Combobox, TagField, DateField and TimeField are 56px high at `md` (were 40). Pass `size="sm"` (40px) in toolbars and dense forms.
- **Rows:** ListRow, TreeRow and ColumnRow are 56px, or 72px with a description (were about 40 and 56). Group headers are 48px.
- **Navigation:** the Sidebar stays 240px wide (`--mica-sidebar-width`; 0.22.0 and 0.22.1 made it 360), its items 56px; the TabBar is 80px high (`--mica-tab-bar-height`, was 52); the top bar 64px (`--mica-header-height`, was 48).
- **Icons:** Material Symbols, drawn filled rather than stroked. Pass `filled` to `Icon` for a current or selected item. Your own stroke icons added with `addIcons` still draw as before.
- **Small parts:** DragHandle is 24px square, TimerToggle `sm` 32px, StatusIcon's default 20px, the TimeGrid hour axis 56px.

Set the size tokens back in your CSS where a screen needs the older size.

## 5. Fonts

`base.css` loads Google Sans Flex on wide screens and Roboto Flex on phones (below 640px), and Google Sans Code for code. A browser downloads only the face it uses: 94 KB on a wide screen, 57 KB on a phone (Latin; Latin Extended only for text that needs it), against Geist's 29 KB. To keep one face everywhere, set `--mica-font-sans: var(--mica-font-web)` (or `var(--mica-font-app)`) on `:root`.

## 6. Screenshots

Retake your app's screenshots in light, dark and at phone width, and look for clipped text: the larger type and controls are the likeliest places for it.
