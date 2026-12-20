// Development only. Read the local VS Code grammars, never ship them.
const fs = require("node:fs")
const path = require("node:path")
const tm = require("vscode-textmate")
const onig = require("vscode-oniguruma")
const samples = require("./samples")

async function tokenize(themes) {
  const root = process.env.VSCODE_EXTENSIONS_DIR ||
    "/Applications/Visual Studio Code.app/Contents/Resources/app/extensions"
  const grammars = new Map()
  for (const id of ["typescript-basics", "javascript", "html", "css", "scss", "json", "ruby", "python", "log", "diff", "docker"]) {
    const dir = path.join(root, id)
    for (const g of require(path.join(dir, "package.json")).contributes.grammars)
      grammars.set(g.scopeName, path.join(dir, g.path))
  }

  const wasm = process.env.ONIG_WASM || require.resolve("vscode-oniguruma/release/onig.wasm")
  await onig.loadWASM(fs.readFileSync(wasm))
  const registry = new tm.Registry({
    onigLib: Promise.resolve(onig),
    loadGrammar: async scope => {
      const file = grammars.get(scope)
      return file ? tm.parseRawGrammar(fs.readFileSync(file, "utf8"), file) : null
    },
  })
  // Check real grammar output on representative tokens, in addition to diversity.
  const expectations = {
    "changes.diff": [[5, "return", "editorGutter.deletedBackground"], [6, "return", "editorGutter.addedBackground"]],
    "build.log": [[1, "[info]", "editorInfo.foreground"], [2, "[warn]", "editorWarning.foreground"], [3, "[error]", "editorError.foreground"]],
    "status.ts": [[0, "Ready", "enumMember"], [3, "outer", "label"], [5, "${", "keyword.control"]],
    "Dockerfile": [[1, "FROM", "storage"]],
    "Price.tsx": [[9, "className", "entity.other.attribute-name"], [10, "format", "function"]],
  }
  for (const [file, [scope, source]] of Object.entries(samples)) {
    const grammar = await registry.loadGrammar(scope)
    for (const { theme, examples, historical } of themes) {
      registry.setTheme({ settings: [
        { settings: { foreground: theme.colors["editor.foreground"], background: theme.colors["editor.background"] } },
        ...theme.tokenColors,
      ] })
      const colors = registry.getColorMap()
      let state = tm.INITIAL
      examples[file] = source.split("\n").map(line => {
        const { tokens, ruleStack } = grammar.tokenizeLine2(line, state)
        state = ruleStack
        const parts = []
        for (let i = 0; i < tokens.length; i += 2) {
          const value = line.slice(tokens[i], tokens[i + 2])
          const color = colors[(tokens[i + 1] >>> 15) & 511]
          if (!color) throw new Error("Missing token color in " + file)
          if (value) parts.push([value, color])
        }
        if (parts.map(([text]) => text).join("") !== line) throw new Error("Token mismatch in " + file)
        return parts
      })
      if (historical) continue
      for (const [line, word, role] of expectations[file] || []) {
        const expected = theme.colors[role] || theme.semanticTokenColors[role] ||
          theme.tokenColors.find(r => [r.scope].flat().includes(role))?.settings.foreground
        const part = examples[file][line].find(([text]) => text.includes(word))
        if (!expected || part?.[1].toLowerCase() !== expected.toLowerCase()) {
          throw new Error(file + " " + word + " expected " + expected + " got " + JSON.stringify(part))
        }
      }
      const used = new Set(examples[file].flat().map(([, color]) => color))
      if (used.size < (file === "Dockerfile" ? 4 : 5)) throw new Error("Too few distinct token colors in " + file)
    }
  }
  registry.dispose()
}

module.exports = tokenize
