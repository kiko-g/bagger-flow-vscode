const fs = require("node:fs")
const path = require("node:path")
const sharp = require("sharp")
const { catalog, variants } = require("./palettes")
const { render, generate } = require("./generate-themes")
const { contrast } = require("./validate")
const tokenize = require("./tokenize")

// Compact, reproducible README contact sheet with actual TextMate token colors.
function sheet(themes, withSidebar = false) {
  const width = 614, height = 322, gap = 16
  const columns = 2
  const sidebar = withSidebar ? 188 : 0
  const w = columns * (width + sidebar + gap) + gap
  const h = Math.ceil(themes.length / columns) * (height + gap) + gap
  let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" font-family="Menlo,monospace">'
  const rect = (x, y, w, h, color, r = 0) => {
    svg += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`
  }
  const text = (x, y, value, fill, size = 16, bold = false) => {
    const safe = value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    svg += `<text xml:space="preserve" x="${x}" y="${y}" fill="${fill}" font-size="${size}" font-weight="${bold ? 700 : 400}">${safe}</text>`
  }
  rect(0, 0, w, h, "#10141c")
  themes.forEach(({ name, colors: c, examples }, index) => {
    const x = gap + sidebar + index % columns * (width + sidebar + gap)
    const y = gap + Math.floor(index / columns) * (height + gap)
    rect(x, y, width, height, c["editor.background"], 10)
    rect(x, y, width, 49, c["editorGroupHeader.tabsBackground"], 10)
    rect(x, y + 34, width, 15, c["editorGroupHeader.tabsBackground"])
    if (withSidebar) {
      const left = x - sidebar
      rect(left, y, sidebar + 10, height, c["sideBar.background"], 10)
      rect(x, y, 10, height, c["editor.background"])
      rect(x, y, 10, 49, c["editorGroupHeader.tabsBackground"])
      rect(x - 1, y, 1, height, c["sideBar.border"])
      text(left + 18, y + 30, "EXPLORER", c["sideBarTitle.foreground"], 13, true)
      text(left + 18, y + 65, "⌄ BAGGER FLOW", c["sideBarSectionHeader.foreground"], 13, true)
      Object.keys(examples).slice(0, 7).forEach((file, i) => {
        const top = y + 79 + i * 32
        if (!i) rect(left, top, sidebar - 1, 32, c["list.activeSelectionBackground"])
        const fg = i ? c["sideBar.foreground"] : c["list.activeSelectionForeground"]
        text(left + 22, top + 21, file.split(".").pop().toUpperCase(), i ? c["descriptionForeground"] : fg, 11, true)
        text(left + 60, top + 21, file, fg, 14)
      })
    }
    rect(x + 18, y + 17, 15, 15, c["focusBorder"], 4)
    text(x + 45, y + 31, name, c["foreground"], 18, true)
    text(x + 494, y + 30, "Price.tsx", c["descriptionForeground"], 15)
    const lines = examples["Price.tsx"]
    let row = 0
    lines.forEach((parts, i) => {
      if (i < 4) return
      const baseline = y + 78 + row++ * 24
      text(x + 16, baseline, String(i + 1).padStart(2), c["editorLineNumber.foreground"], 14)
      let left = x + 53
      for (const [value, color] of parts) {
        text(left, baseline, value, color)
        left += value.length * 9.635
      }
    })
  })
  return Buffer.from(svg + "</svg>")
}

function readPrevious(ref) {
  const { execFileSync } = require("node:child_process")
  const { parse } = require("jsonc-parser")
  const read = file => parse(fs.existsSync(path.join(ref, "package.json"))
    ? fs.readFileSync(path.join(ref, file), "utf8")
    : execFileSync("git", ["show", ref + ":" + file], { encoding: "utf8" }))
  const version = read("package.json").version
  return read("package.json").contributes.themes.map(entry => {
    const theme = read(entry.path)
    const name = entry.label.split(": ")[1] || "Navy"
    const colors = { ...theme.colors }
    const min = Math.min(...theme.tokenColors.map(r => contrast(r.settings.foreground, colors["editor.background"])))
    return { historical: true, version, name, colors, theme, min: min.toFixed(2), examples: {} }
  })
}

async function main() {
  generate(true)
  const themes = catalog().map(({ key, name, edition, colors }) => {
    const theme = render(colors)
    const min = Math.min(...theme.tokenColors.map(r => contrast(r.settings.foreground, theme.colors["editor.background"])))
    return { version: require("../package.json").version, key, name, edition, theme, colors: theme.colors, min: min.toFixed(2), examples: {} }
  })
  const previous = process.argv[2] ? readPrevious(process.argv[2]) : []
  await tokenize([...themes, ...previous])
  require("./showcase")(themes, previous)
  const display = ({ version, key, name, edition, colors, min, examples }) => ({ version, key, name, edition, colors, min, examples })
  const data = themes.map(current => {
    const old = previous.find(v => v.name === current.name) ||
      (current.edition === "Classic" && previous.find(v => v.name === variants[current.key].name))
    return { ...display(current), previous: old && display(old) }
  })
  const html = fs.readFileSync(path.join(__dirname, "preview.html"), "utf8")
  fs.writeFileSync("preview.html", html.replace("/*THEMES*/", () => JSON.stringify(data).replaceAll("<", "\\u003c")))
  const baseEntries = data.filter(t => !t.edition || t.edition === "Classic")
  const bases = baseEntries.map(t => ({ ...t, name: variants[t.key].name }))
  await sharp(sheet(bases), {density: 144}).png().toFile("screenshots/themes.png")
  const pairs = baseEntries.flatMap(base => {
    const other = data.find(t => t !== base && t.key === base.key)
    return other ? [base, other] : []
  })
  if (pairs.length) await sharp(sheet(pairs, true), {density: 144}).png().toFile("screenshots/sidebar.png")
  console.log("Rendered " + data.length + " picker entries × " + Object.keys(data[0].examples).length + " samples")
}

main().catch(error => { console.error(error); process.exitCode = 1 })
