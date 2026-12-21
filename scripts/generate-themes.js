const fs = require("node:fs")
const path = require("node:path")
const assert = require("node:assert/strict")
const base = require("../themes/bagger-flow-dark-base.json")
const { defaults, catalog } = require("./palettes")

const { validate, contrast, luminance } = require("./validate")
const root = path.join(__dirname, "..")
const opaque = /^#[0-9a-f]{6}$/i
const color = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i

function mix(a, b, weight) {
  return "#" + [1, 3, 5].map(i => {
    const channel = hex => parseInt(hex.slice(i, i + 2), 16)
    return Math.round(channel(a) * (1 - weight) + channel(b) * weight).toString(16).padStart(2, "0")
  }).join("")
}

function palette(overrides) {
  for (const key of Object.keys(overrides)) assert(key === "sidebar" || key === "valueAccent" || Object.hasOwn(defaults, key), "Unknown role " + key)
  const p = {
    ...defaults, ...overrides,
    error: "#ff939f", warning: "#ffd080", success: "#7ce6ad", info: "#82c5ff",
  }
  if (!Object.hasOwn(overrides, "sidebar")) p.sidebar = p.chrome
  p.valueAccent ??= p.property
  for (const [key, value] of Object.entries(p)) assert(opaque.test(value), "Expected #RRGGBB for " + key)
  for (const role of ["info", "error"]) {
    if (contrast(p[role], p.editor) < 6.4) p[role] = lift(p.editor, mix(p[role], "#ffffff", .42), 6.45)
  }
  const surfaces = new Set(["editor", "chrome", "sidebar", "accent", "muted"])
  const ink = []
  for (const [role, value] of Object.entries(p)) {
    if (surfaces.has(role)) continue
    assert(contrast(value, p.editor) >= 4.5, role + " contrast below 4.5 on editor")
    ink.push(value)
  }
  const raised = mix(p.editor, p.text, .075)
  const line = mix(p.editor, p.text, 7 / 255)
  // Compose against the real host, including the underlying current line or diff.
  function tint(background, signal, maxOpacity) {
    for (let a = maxOpacity; a > 0; a--) {
      const result = mix(background, signal, a / 255)
      if (ink.every(fg => contrast(fg, result) >= 4.52)) {
        return signal + a.toString(16).padStart(2, "0")
      }
    }
    throw new Error("No readable overlay for " + signal + " on " + background)
  }
  function lift(background, hue, min) {
    for (let step = 0; step <= 100; step++) {
      const fill = mix(background, hue, step / 100)
      if (contrast(fill, background) >= min) return fill
    }
    throw new Error("Insufficient contrast against " + background)
  }
  const lighterNav = luminance(p.sidebar) > luminance(p.editor)
  const popupSelection = lift(raised, mix(p.accent, p.text, .26), 1.55)
  const fieldBorder = lift(raised, p.muted, 3)
  return {
    ...p, raised, popupSelection, fieldBorder,
    listMatch: mix(p.accent, "#ffffff", .40),
    selectedTextBg: tint(line, p.accent, 64),
    insertedWord: tint(mix(p.editor, p.success, 10 / 255), p.success, 24),
    deletedWord: tint(mix(p.editor, p.error, 10 / 255), p.error, 28),
    findFill: tint(p.editor, p.warning, 20),
    conflictFill: tint(p.editor, p.warning, 24),
    bracketFill: tint(p.editor, p.accent, 28),
    errorSurface: mix(p.chrome, p.error, .11),
    warningSurface: mix(p.chrome, p.warning, .10),
    infoSurface: mix(p.chrome, p.info, .10),
    secondaryHover: mix(raised, p.text, .10),
    badgeSurface: mix(p.chrome, p.text, .16),
    ink: "#101522",
    border: mix(p.chrome, p.text, .16),
    hover: mix(p.accent, "#ffffff", .22),
    selection: mix(p.chrome, p.accent, .20),
    activityIcon: lighterNav ? mix(p.accent, "#ffffff", .22) : p.accent,
    explorerSelection: mix(p.sidebar, p.accent, .20),
    sidebarBorder: mix(p.sidebar, p.text, lighterNav ? .08 : .16),
    lineNumber: mix(p.editor, p.muted, .80),
  }
}

// Resolve whole role references exactly once. Only UI colors may specify /AA.
function render(overrides) {
  const p = palette(overrides)
  function resolve(value, syntax = false) {
    const match = /^@(\w+)(?:\/([a-f\d]{2}))?$/i.exec(value)
    const result = match ? p[match[1]] + (match[2] || "") : value
    assert((syntax ? opaque : color).test(result), "Invalid color or role " + value)
    return result
  }
  const theme = structuredClone(base)
  for (const [key, value] of Object.entries(theme.colors)) theme.colors[key] = resolve(value)
  for (const { settings } of theme.tokenColors) settings.foreground = resolve(settings.foreground, true)
  for (const [key, value] of Object.entries(theme.semanticTokenColors)) {
    if (typeof value === "string") theme.semanticTokenColors[key] = resolve(value, true)
    else if (value.foreground) value.foreground = resolve(value.foreground, true)
  }
  return theme
}

function generate(check = false) {
  const files = new Map()
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
  const settings = new Set()
  pkg.contributes.themes = catalog().map(({ name, colors, contribution }) => {
    const { path: file, label, id = label } = contribution
    assert(/^themes\/bagger-flow-dark--[a-z0-9-]+\.json$/.test(file), "Invalid theme path " + file)
    assert(!files.has(file) && !settings.has(id), "Duplicate theme " + name)
    settings.add(id)
    const theme = render(colors)
    validate(theme, name)
    files.set(file, theme)
    return contribution
  })
  files.set("package.json", pkg)
  for (const [name, data] of files) {
    const file = path.join(root, name)
    const contents = JSON.stringify(data, null, 2) + "\n"
    if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === contents) continue
    if (check) throw new Error(name + " is stale. Run npm run generate.")
    fs.writeFileSync(file, contents)
  }
  console.log((check ? "Verified " : "Generated ") + pkg.contributes.themes.length + " themes")
}

module.exports = { render, generate, mix }
if (require.main === module) generate(process.argv.includes("--check"))
