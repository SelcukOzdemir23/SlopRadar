# SlopRadar

An open-source explorer for changes to community-maintained YouTube channel lists.
SlopRadar is a working title. The project verifies AiSList snapshots and records release history.

## Local verification

With Node.js 24 or newer, run the following commands from the project root.

```sh
npm ci
npm run typecheck
npm test
npm run sync
```

Of these commands, only the sync step contacts Flow. It saves the verified list under
`.cache/aislist.json` and skips the snapshot download on a healthy repeat.
Run one sync at a time. The cache is excluded from Git. See the
[update contract](specs/001-verified-data-pipeline/contracts/update.md).

## Roadmap

- MVP — verify Flow releases, archive changes, show an overview, look up a channel locally and compare versions.
- v1 — add trend charts, exports and source notes, then check accessibility and performance before release.
- Later — explore YouTube Music artist history in a dedicated view. A CLI and weekly reports are optional.

The planned static site uses Astro and TypeScript. GitHub Actions will publish
to Pages when code or verified data changes. A separate data branch will keep
verified history. Search indexes will load on demand.

See [development rules](AGENTS.md) and [data attribution](DATA_LICENSE.md).
The [MIT license](LICENSE) covers original project code.

## Version archive

The [data branch](https://github.com/SelcukOzdemir23/SlopRadar/tree/data)
stores the latest verified snapshot, signed manifests, compressed deltas and
[summary rows](https://github.com/SelcukOzdemir23/SlopRadar/blob/data/history.json).
Read the [attribution and noncommercial terms](DATA_LICENSE.md) before reuse.

Run `npm run archive` to start a separate local history in `.cache/archive`.
To continue the published history instead, clone the data branch into that
empty location before running the command. Local runs never push.
The Archive AiSList workflow checks daily at 04:47 UTC and supports manual runs.

Each row represents a release. Earlier counts are reconstructed by reversing
verified changes. A null date means the publication time was unavailable.
A null change means there is no verified transition into that release.
An interrupted sequence names the last known version in `gapAfterVersion`.
Handles and channel IDs overlap and must be counted separately.
