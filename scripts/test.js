const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const { render, generate, mix } = require("./generate-themes")
const { variants, defaults, catalog } = require("./palettes")
const { validate, contrast, luminance } = require("./validate")
const { themes } = require("../package.json").contributes

test("generated files and manifest are current, with no orphan themes", () => {
  generate(true)
  const files = fs.readdirSync("themes").filter(file => file.startsWith("bagger-flow-dark--"))
  assert.deepEqual(files.sort(), themes.map(t => t.path.slice(7)).sort())
  assert.equal(new Set(themes.map(t => t.label)).size, themes.length)
  assert.equal(new Set(themes.map(t => t.id || t.label)).size, themes.length)
  assert.equal(themes.length, 13)
  assert.equal(new Set(catalog().map(t => t.id)).size, themes.length)
  assert.equal(Object.keys(variants).length, 10)
  assert.equal(themes[0].label, "Bagger Flow")
  assert.equal(themes[0].path, "themes/bagger-flow-dark--navy-blue-darker.json")
})

test("each base palette has distinct editor and syntax palettes", () => {
  const all = Object.values(variants).map(v => render(v.colors))
  assert.equal(new Set(all.map(t => t.colors["editor.background"])).size, all.length)
  assert.equal(new Set(all.map(t => JSON.stringify(t.tokenColors))).size, all.length)
})

test("shared hex values do not cascade into unrelated roles", () => {
  const theme = render({ editor: defaults.chrome, chrome: "#223344", storage: defaults.control, control: "#ffcccc" })
  assert.equal(theme.colors["editor.background"], defaults.chrome)
  assert.equal(theme.colors["sideBar.background"], "#223344")
  assert.equal(theme.tokenColors.find(r => r.name === "Storage and Declarations").settings.foreground, defaults.control)
  assert.equal(theme.semanticTokenColors.function, defaults.callable)
  assert.equal(render({}).colors["editor.background"], defaults.editor)
})

test("misspellings, alpha, low contrast and malformed values are rejected", () => {
  assert.throws(() => render({ edtor: "#123456" }), /Unknown role/)
  assert.throws(() => render({ callable: "#ffffff66" }), /RRGGBB/)
  assert.throws(() => render({ accent: "#gggggg" }), /RRGGBB/)
  assert.throws(() => validate(render({ comment: defaults.editor }), "bad"), /comment contrast/i)
  const broken = render({})
  broken.semanticTokenColors.function = { foreground: "#ffffffe0" }
  assert.throws(() => validate(broken, "bad"), /opaque/)
  assert.equal(contrast("#000000", "#ffffff"), 21)
})

for (const { label, path, uiTheme } of themes) {
  test(label + " · interface, syntax and highlights", () => {
    const theme = JSON.parse(fs.readFileSync(path, "utf8"))
    validate(theme, label)
    assert.equal(uiTheme, "vs-dark")
    assert.equal(theme.type, "dark")
    assert.equal(theme.semanticHighlighting, true)
    assert(!JSON.stringify(theme).includes('"@'))
    const c = theme.colors
    for (const change of ["inserted", "removed"]) {
      assert(!Object.hasOwn(c, "diffEditor." + change + "TextBorder"))
    }
    const ink = new Set([c["editor.foreground"], ...theme.tokenColors.map(r => r.settings.foreground),
      ...Object.values(theme.semanticTokenColors).map(value => typeof value === "string" ? value : value.foreground).filter(Boolean)])
    const layers = [
      ["editor.selectionBackground"], ["editor.lineHighlightBackground"], ["editor.findMatchBackground"],
      ["editor.lineHighlightBackground", "editor.selectionBackground"],
      ["diffEditor.insertedLineBackground", "diffEditor.insertedTextBackground"],
      ["diffEditor.removedLineBackground", "diffEditor.removedTextBackground"],
      ["mergeEditor.change.background", "mergeEditor.change.word.background"],
      ["mergeEditor.changeBase.background", "mergeEditor.changeBase.word.background"],
      ["mergeEditor.conflictingLines.background"], ["peekViewEditor.matchHighlightBackground"],
      ["searchEditor.findMatchBackground"], ["editorBracketMatch.background"],
    ]
    for (const keys of layers) {
      let bg = c["editor.background"]
      for (const key of keys) {
        const opacity = parseInt(c[key].slice(7), 16) / 255
        assert(opacity > 0 && opacity < 1)
        bg = mix(bg, c[key], opacity)
      }
      for (const fg of ink) assert(contrast(fg, bg) >= 4.5, keys.join("+") + " " + fg + " on " + bg)
      if (keys.length === 1 && keys[0] === "editor.selectionBackground")
        assert(contrast(bg, c["editor.background"]) >= 1.28, "Selection blends into the editor")
    }
    const selectors = theme.tokenColors.flatMap(r => r.scope)
    assert.equal(new Set(selectors).size, selectors.length)
    for (const [fg, bg, minimum] of [
      ["editorSuggestWidget.selectedBackground", "editorSuggestWidget.background", 1.5],
      ["menu.selectionBackground", "menu.background", 1.5],
      ["quickInputList.focusBackground", "quickInput.background", 1.5],
      ["checkbox.border", "checkbox.background", 3],
      ["input.border", "input.background", 3],
      ["editorGhostText.foreground", "editor.background", 4.5],
      ["editorInlayHint.foreground", "editorInlayHint.background", 4.5],
      ["list.highlightForeground", "list.activeSelectionBackground", 4.5],
    ]) assert(contrast(c[fg], c[bg]) >= minimum, fg + " on " + bg)
  })
}

test("lighter navigation stays distinct on both contrast variants", () => {
  for (const id of ["weaponized-115", "lights-out-blue"]) {
    const pair = catalog().filter(t => t.key === id)
    assert.deepEqual(pair.map(t => t.edition), ["Classic", "New Gen"])
    const [classic, modern] = pair.map(t => render(t.colors))
    const [oldEntry, newEntry] = pair.map(t => t.contribution)
    assert.equal(oldEntry.id, "Bagger Flow Dark: " + variants[id].name)
    assert.equal(oldEntry.label, oldEntry.id + " (Classic)")
    assert.equal(newEntry.label, oldEntry.id + " (New Gen)")
    assert.equal(classic.colors["sideBar.background"], classic.colors["tab.inactiveBackground"])
    assert.deepEqual(classic.tokenColors, modern.tokenColors)
    assert.deepEqual(classic.semanticTokenColors, modern.semanticTokenColors)
    const c = modern.colors
    const changes = Object.keys(c).filter(k => c[k] !== classic.colors[k])
    assert.deepEqual(changes, [
      "activityBar.background", "activityBar.border", "activityBar.foreground",
      "list.activeSelectionBackground", "list.focusBackground",
      "sideBar.background", "sideBar.border", "sideBarSectionHeader.background",
    ])
    const sidebar = c["sideBar.background"]
    assert(luminance(sidebar) > luminance(c["editor.background"]))
    assert(contrast(sidebar, c["editor.background"]) >= (id === "lights-out-blue" ? 1.4 : 1.15))
    assert.equal(c["sideBarSectionHeader.background"], sidebar)
    assert.equal(c["activityBar.background"], sidebar)
    assert.equal(c["tab.activeBackground"], c["editor.background"])
    assert.notEqual(c["list.activeSelectionBackground"], sidebar)
    const inactive = c["list.inactiveSelectionBackground"]
    const selected = mix(sidebar, inactive, parseInt(inactive.slice(7), 16) / 255)
    assert(contrast(c["list.inactiveSelectionForeground"], selected) >= 4.5)
  }
})

test("Navy (Darker) lowers workbench surfaces without recoloring code", () => {
  const pair = catalog().filter(t => t.key === "navy-blue")
  assert.deepEqual(pair.map(t => t.contribution.label), ["Bagger Flow", "Bagger Flow Dark: Navy"])
  const [darker, navy] = pair.map(t => render(t.colors))
  assert.deepEqual(navy.tokenColors, darker.tokenColors)
  assert.deepEqual(navy.semanticTokenColors, darker.semanticTokenColors)
  const c = darker.colors
  for (const key of ["editor.foreground", "sideBar.foreground", "focusBorder", "terminal.foreground"])
    assert.equal(c[key], navy.colors[key])
  for (const key of [
    "editor.background", "editorGutter.background", "sideBar.background", "activityBar.background",
    "tab.activeBackground", "tab.inactiveBackground", "statusBar.background", "titleBar.activeBackground",
    "panel.background", "terminal.background", "input.background", "editorSuggestWidget.background",
    "menu.background", "quickInput.background", "notifications.background", "chat.requestBackground",
  ]) assert(luminance(c[key]) < luminance(navy.colors[key]), key)
  assert(luminance(c["terminal.background"]) < luminance(c["editor.background"]))
  assert(luminance(c["editor.background"]) < luminance(c["sideBar.background"]))
})

test("Navy properties match across TextMate and semantic highlighting", () => {
  for (const entry of catalog().filter(t => t.key === "navy-blue")) {
    const theme = render(entry.colors)
    const rule = scope => theme.tokenColors.find(r => [r.scope].flat().includes(scope)).settings.foreground
    assert.equal(theme.semanticTokenColors.property, "#b4c8ed")
    assert.equal(rule("meta.object-literal.key"), "#b4c8ed")
    assert.equal(rule("variable.other.property"), "#b4c8ed")
    assert.equal(rule("support.constant.property-value.css"), "#ff91b5")
  }
})
