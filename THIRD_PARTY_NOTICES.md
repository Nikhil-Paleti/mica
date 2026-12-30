# Third-party notices

mica's own code, styles, icons and logo are under the MIT licence in [LICENSE](LICENSE). It also ships the files below, which keep their own licences.

## Bundled with mica

| What             | Files                                                                                                                       | Licence                                                                        | Licence text                                                         |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Google Sans Flex | `src/fonts/google-sans-flex-*.woff2`, `swift/fonts/*.ttf` and `flutter/fonts/GoogleSansFlex.ttf` (Latin and Latin Extended) | SIL Open Font License 1.1, Copyright 2015 The Google Sans Flex Authors         | [src/fonts/GoogleSansFlex-OFL.txt](src/fonts/GoogleSansFlex-OFL.txt) |
| Google Sans Code | `src/fonts/google-sans-code-*.woff2` and `flutter/fonts/GoogleSansCode.ttf` (Latin and Latin Extended)                      | SIL Open Font License 1.1, Copyright 2025 The Google Sans Code Project Authors | [src/fonts/GoogleSansCode-OFL.txt](src/fonts/GoogleSansCode-OFL.txt) |

Source: Google Fonts (fonts.google.com), from github.com/googlefonts/googlesans-flex and github.com/googlefonts/googlesans-code. mica ships the Latin and Latin Extended parts of each variable font as WOFF2, trimmed to weights 400 to 700 (and, for Google Sans Flex, the optical size axis). The Swift package has Google Sans Flex as TTF, made from the same WOFF2 files, in weights 400, 600 and 700, and the Flutter package has each font as one variable TTF with the same axes, and a grade for Google Sans Flex. The OFL lets them be used, bundled and redistributed with any software, but not sold on their own; the full terms are in the licence texts above, which travel with the fonts.

Icons: mica's icons (`src/icons/icons.ts`, `src/icons/extra/index.ts`, `src/canvas/icons.ts`) are path data from Google's [Material Symbols](https://github.com/google/material-design-icons), Outlined, under the Apache License 2.0 (https://www.apache.org/licenses/LICENSE-2.0), Copyright Google LLC. mica copies the paths unchanged.

## Installed alongside mica

These are dependencies, not copies: npm installs them from their own packages, each with its own licence file.

| Package                   | Licence    |
| ------------------------- | ---------- |
| `bits-ui`                 | MIT        |
| `@internationalized/date` | Apache-2.0 |
| `sortablejs`              | MIT        |

`@material/material-color-utilities` (Apache-2.0) is a development dependency only: `./dev.sh theme` uses it to make colors, and apps install none of it.
