# Refining Bagger Flow

Use Node 22 or newer and run `npm ci` in the project root.

1. Edit `scripts/palettes.js`. Each variant has a stable file ID, a display name and opaque six-digit colors. Missing roles inherit from Navy. Navy uses `darker` to override only the editor, chrome and sidebar surfaces. The optional `newGen: { sidebar: "#rrggbb" }` entry creates two choices. Classic keeps the base file path and original settings ID. New Gen inherits the palette with a separate navigation color. The tests verify which eight UI values may change and require identical syntax in each pair. Keep settings IDs stable when editing picker labels.
2. Edit `themes/bagger-flow-dark-base.json` for shared rules. This template uses `@role` for a color and `@role/AA` for UI opacity in hex. Literal colors are also valid. A semantic foreground and a TextMate rule can reference the same role.
3. Run `npm run generate` and `npm test`. The generator validates every theme before writing output and updates the manifest. Tests catch stale files, unexpected extra variants, invalid colors, contrast regressions and accidental role collisions. When retiring a theme, explicitly remove its generated file.
4. Review the comparison below. For a live check, run `code --extensionDevelopmentPath="$PWD" --new-window` and open a project with TSX and CSS. Check completion lists, editor selections, Git changes and a terminal. Toggle `editor.semanticHighlighting.enabled` to compare language server output with TextMate highlighting.
5. Update the README and changelog, then run `npm run build` to create the local VSIX.

## Compare palettes

Install the optional preview dependencies once with `npm install --prefix scripts --no-package-lock`. On macOS the renderer uses the standard VS Code install. Elsewhere, set `VSCODE_EXTENSIONS_DIR` to VS Code's built-in `resources/app/extensions` directory.

Run `npm run preview` to render the interactive `preview.html` and the README images `screenshots/themes.png` and `screenshots/sidebar.png`. Use `npm run preview -- HEAD` to include before-and-after toggles against the last commit. Pass a Git revision or a local directory containing the previous package and its theme files to compare releases. The preview checks representative tokens against the installed language grammars.

The renderer tokenizes the fixtures in `scripts/samples.js` with VS Code grammars. The preview simulates the surrounding editor UI. Semantic token providers, user overrides and additional extensions may change the result in an editor.

Contrast tests use relative luminance in sRGB. Syntax is checked against the plain background and individual and stacked selection, current-line, diff, merge and find overlays at 4.5∶1. The checks cover selected UI pairs and use 3∶1 for line numbers. They do not model every combination of overlapping decorations.

## Release procedure

Set the release version in the manifest and lockfile, update the changelog and run `npm run build`. Review the generated VSIX. The independent `npm run publish:vscode` and `npm run publish:ovsx` commands consume that same versioned file. Provide the required publishing credential through the environment. If the second store fails, retry only that store. The combined command `npm run publish` runs them in that order and stops on failure.
