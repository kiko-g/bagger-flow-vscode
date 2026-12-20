# Project structure

- `themes/bagger-flow-dark-base.json` is the shared source template for UI colors, TextMate scopes and semantic rules.
- `scripts/palettes.js` defines Navy defaults and per-variant UI and syntax overrides.
- `scripts/generate-themes.js` resolves named roles and updates the manifest. Navy is an explicit variant.
- `themes/bagger-flow-dark--*.json` are generated. Edit the sources above and run `npm run generate`.
- `scripts/preview.js` produces the interactive comparison and README preview. See `docs/themes.md`.
- Update README and CHANGELOG for releases.
