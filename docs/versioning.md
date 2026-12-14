# Versioning

mica uses semver with git tags. There is no registry: apps install a tag straight from GitHub.

## In an app

```json
"dependencies": {
  "mica": "github:Nikhil-Paleti/mica#v0.13.0"
}
```

```ts
import "mica/tokens.css";
import "mica/base.css"; // fonts, body, headings, code
import { Button, Dialog, Menu, Panel, Select, TextField } from "mica";
```

To upgrade, change the tag, read the CHANGELOG entries in between, then `npm install`.

The repo is private, so the machine that installs needs GitHub read access: your own git login locally, and in an app's CI a token or deploy key with read access to mica.

## What bumps what

- **Patch** (0.1.0 → 0.1.1): bug fixes and visual polish that keep every name and prop.
- **Minor** (0.1.0 → 0.2.0): a new component, token or prop.
- **Major** (0.x → 1.0, 1.x → 2.0): renaming or removing a token, component or prop, or changing what one means.

While on 0.x, breaking changes still go in a minor and are marked **Breaking** in the CHANGELOG.

Before removing or renaming something, keep the old name working as a deprecated alias for at least one minor release.

## Releasing

1. Add the changes under a new version heading in `CHANGELOG.md`.
2. Set the same version in `package.json`.
3. Run `./dev.sh verify` (lint, typecheck, tests, build) on the release branch, then merge to main.
4. Tag main and push the tag:

```sh
git tag v0.13.0 && git push origin v0.13.0
```

Tags are never moved or deleted once an app may pin them.
