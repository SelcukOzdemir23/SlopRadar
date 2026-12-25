# SlopRadar

An open-source explorer for changes to community-maintained YouTube channel lists.
SlopRadar is a working title. The project is in specification development.

## Roadmap

- MVP — verify Flow releases, archive changes, show an overview, look up a channel locally and compare versions.
- v1 — add trend charts, exports and source notes, then check accessibility and performance before release.
- Later — explore YouTube Music artist history in a dedicated view. A CLI and weekly reports are optional.

The planned static site uses Astro and TypeScript. GitHub Actions will publish
to Pages when code or verified data changes. A separate data branch will keep
verified history. Search indexes will load on demand.

See [development rules](AGENTS.md) and [data attribution](DATA_LICENSE.md).
The [MIT license](LICENSE) covers original project code.
