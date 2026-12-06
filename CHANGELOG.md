# Changelog

Every release of mica. Versioning rules: [docs/versioning.md](docs/versioning.md).

## 0.1.0

First version.

- Tokens: light and dark from one set of `--mica-*` CSS variables (`light-dark()`), a 12-step neutral gray scale, one blue accent, state colors, glass and shadow for floating layers, radius, 4px spacing, type, control sizes, motion and layers. Theme follows the system, `data-theme` forces it.
- `base.css`: optional page font, colors, focus ring and `kbd`.
- `Select`: styled replacement for native selects with hints, search, icons, sizes and full keyboard support.
- `Menu`: action menu with shortcuts, separators, danger and disabled items.
- `Panel`: solid surface whose header wraps instead of overlapping.
- Helpers: `place`, `follow`, `portal`, `onPressOutside`, `step`, `edge`, `typeahead`.
- Guidelines in `docs/guidelines.md`; playground with `npm run dev`.
