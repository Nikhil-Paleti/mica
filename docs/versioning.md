# Versioning

mica follows [semantic versioning](https://semver.org) from 0.14.0 on. Releases are git tags on GitHub; mica is not published to the npm registry, and apps install a tag straight from GitHub.

## Install and pin a version

```sh
npm install github:Nikhil-Paleti/mica#v0.23.13
```

That writes the tag into your `package.json`:

```json
"dependencies": {
  "mica": "github:Nikhil-Paleti/mica#v0.23.13"
}
```

Always pin a tag (`#v0.23.13`), never a branch: `main` moves, a tag doesn't. Your lockfile records the exact commit.

To upgrade, change the tag, read the [CHANGELOG](../CHANGELOG.md) entries in between (and the migration guide for each minor, such as [migrating to 0.13](migrating-to-0.13.md)), then run `npm install`.

## What a version can change

mica is on 0.x, so the rules are those of semver before 1.0:

- **Patch** (0.14.0 → 0.14.1) never breaks anything: bug fixes, and visual polish that keeps every name, prop, token and behaviour. Upgrading a patch is always safe.
- **Minor** (0.14.x → 0.15.0) may break things: new components, props and tokens, and also renames and removals. Every break is marked **Breaking** in the CHANGELOG, and each minor that breaks something has a migration guide in `docs/`.
- **Major** (1.0 and later): once mica reaches 1.0, only a major may break things, and a minor only adds.

So pin a minor you've tested, take patches freely, and read the CHANGELOG before moving to the next minor.

## Deprecations

Nothing is removed or renamed without warning. When a prop, type, class, CSS variable, token or export gets a new name or goes away:

1. The minor that changes it keeps the old name working as a deprecated alias: marked `@deprecated` in its JSDoc (or in a comment in the CSS), naming its replacement. For props, both names work and the new one wins.
2. The next minor removes it.

So a deprecated name lives for exactly one minor before it goes: a name deprecated in 0.13 works through every 0.13.x and is removed in 0.14.0. Each removal is listed in that minor's migration guide.

## How releases are cut

Only the maintainer cuts releases, by merging a release pull request.

1. Changes land on `main` through pull requests, each with a line under `## Unreleased` in `CHANGELOG.md`.
2. A release pull request turns `## Unreleased` into the version heading with a short summary, sets the same version in `package.json` and `package-lock.json`, updates the pinned tag in the README and this page, and passes `./dev.sh verify`.
3. Once it is merged, the Release workflow (`.github/workflows/release.yml`) sees a version with no tag yet, tags the merged commit `v<version>` and makes a GitHub release with that version's CHANGELOG section as its notes. Nobody pushes the tag by hand. A merge that leaves the version alone does nothing.

Tags are never moved or deleted once pushed, since apps may pin them.
