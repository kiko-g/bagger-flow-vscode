"use strict"
const $ = (s) => document.querySelector(s)
const el = (tag, cls, text) => {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text !== undefined) e.textContent = text
  return e
}
const icon = (name) => {
  const t = el("template")
  t.innerHTML = icons[name]
  return t.content.firstElementChild
}
function button(label, glyph, action, cls = "btn", compact = false) {
  const b = el("button", cls)
  b.setAttribute("aria-label", label)
  b.title = label
  if (glyph) b.append(icon(glyph))
  if (!compact) b.append(label)
  b.onclick = action
  return b
}
const tool = (label, glyph, action) => button(label, glyph, action, "icon", true)
const dot = (color) => {
  const d = el("i", "dot")
  d.style.background = color
  return d
}
function pick(options, value, change, label) {
  const e = el("select")
  e.setAttribute("aria-label", label)
  for (const [k, v] of options) e.add(new Option(v, k, false, k === value))
  e.onchange = () => change(e.value)
  return e
}
function wave() {
  const cn = $("#wave"),
    ctx = cn.getContext("2d"),
    w = cn.clientWidth,
    h = cn.clientHeight
  const scale = Math.min(devicePixelRatio || 1, 2)
  cn.width = w * scale
  cn.height = h * scale
  ctx.scale(scale, scale)
  const grad = ctx.createLinearGradient(0, 0, w, 0)
  ;["#30e1ba", "#54edd4", "#52bfea", "#9281fc", "#c682ef"].forEach((color, i) =>
    grad.addColorStop(i / 4, color),
  )
  ctx.strokeStyle = grad
  for (let j = 0; j < 90; j++) {
    const t = j / 89
    ctx.beginPath()
    for (let i = 0; i <= 300; i++) {
      const x = i / 300
      const y =
        0.53 +
        0.24 * Math.sin(x * 9.7 - 1.6 + t * 3.4) +
        0.097 * Math.sin(x * 16 + 1.9 - t * 3.1) +
        0.15 * (t - 0.5)
      ctx.lineTo(x * w, y * h)
    }
    ctx.lineWidth = j % 9 === 0 ? 1.12 : 0.72
    ctx.globalAlpha = 0.16 + 0.62 * Math.pow(Math.sin(Math.PI * t), 2)
    ctx.stroke()
  }
}
let timer
function toast(text) {
  clearTimeout(timer)
  $("#toast").textContent = text
  $("#toast").className = "show"
  timer = setTimeout(() => ($("#toast").className = ""), 2100)
}
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    toast("Copied to clipboard")
  } catch {
    window.prompt("Copy this value", text)
  }
}
function openDialog(title) {
  const d = $("#dialog"),
    top = el("div", "dialogtitle")
  const h = el("h2", "", title)
  h.id = "modal-title"
  d.setAttribute("aria-labelledby", h.id)
  top.append(
    h,
    tool("Close", "X", () => d.close()),
  )
  d.replaceChildren(top)
  d.showModal()
  return d
}
function install() {
  const d = openDialog("Install Bagger Flow")
  d.append(
    el("p", "", "Install Bagger Flow once, then open Preferences → Color Theme and search for Bagger Flow."),
  )
  for (const [name, url] of [
    ["VS Code Marketplace", "https://marketplace.visualstudio.com/items?itemName=kikogoncalves.bagger-flow"],
    ["Open VSX", "https://open-vsx.org/extension/kikogoncalves/bagger-flow"],
  ]) {
    const a = el("a", "btn", name)
    a.href = url
    a.append(icon("ArrowUpRight"))
    d.append(a)
  }
  d.append(el("p", "", "Or open Quick Open in VS Code with ⌘P or Ctrl+P and paste this command."))
  const cmd = "ext install kikogoncalves.bagger-flow"
  d.append(
    button(
      cmd,
      "Copy",
      () => {
        d.close()
        copy(cmd)
      },
      "btn code",
    ),
  )
}
const pages = {
  playground: ["Theme playground", ""],
  collection: ["Theme collection", "Ten palettes, including Navy (Darker) and two New Gen sidebar options."],
  inspector: [
    "Token inspector",
    "Explore the colors behind the interface, syntax and semantic highlighting.",
  ],
}
function start(data) {
  const themes = data.themes,
    files = Object.keys(themes[0].examples)
  pages.playground[1] = `Compare ${themes.length} dark themes across ${files.length} code samples.`
  for (const t of themes) {
    t.colors = Object.fromEntries(data.ui.map((k, i) => [k, t.ui[i]]))
    t.accent = t.colors.focusBorder
  }
  const main = $("#content")
  const query = new URLSearchParams(location.search)
  const valid = (id, fallback) =>
    themes.findIndex((t) => t.id === id) >= 0 ? themes.findIndex((t) => t.id === id) : fallback
  let sides = [
    valid(query.get("left"), 0),
    valid(
      query.get("right"),
      themes.findIndex((t) => t.key === "orchid"),
    ),
  ]
  let file = files.includes(query.get("file")) ? query.get("file") : files[0]
  let explorer = query.has("tree") ? query.get("tree") === "1" : window.innerWidth > 1320
  let single = query.get("view") === "single",
    historyMode = query.get("view") === "versions" && !!themes[sides[0]].v1
  let inspected = valid(query.get("theme"), sides[0]),
    filter = "",
    group = "All",
    page
  function url() {
    const u = new URL(location.href)
    u.search = ""
    const params = {
      left: themes[sides[0]].id,
      right: themes[sides[1]].id,
      file,
      tree: explorer ? "1" : "0",
      view: historyMode ? "versions" : single ? "single" : "compare",
      theme: themes[inspected].id,
    }
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v)
    u.hash = page
    return u.href
  }
  function show() {
    page = Object.hasOwn(pages, location.hash.slice(1)) ? location.hash.slice(1) : "playground"
    for (const a of document.querySelectorAll("nav a")) {
      if (a.hash === "#" + page) a.setAttribute("aria-current", "page")
      else a.removeAttribute("aria-current")
    }
    $("h1").replaceChildren(pages[page][0], el("span", "", "."))
    $("#subtitle").textContent = pages[page][1]
    $("#release").textContent = "VS Code   /   v" + data.version
    main.replaceChildren()
    if (page === "playground") playground()
    else if (page === "collection") collection()
    else inspect()
    try {
      history.replaceState(null, "", url())
    } catch {}
  }
  const go = (p) => {
    if (location.hash === "#" + p) show()
    else location.hash = p
  }
  function select(index, side) {
    sides[side] = index
    if (!historyMode && sides[0] === sides[1]) sides[1 - side] = (index + 1) % themes.length
    if (historyMode && !themes[sides[0]].v1) historyMode = false
    show()
  }
  function choose(side) {
    const d = openDialog("Choose a theme")
    for (const [index, t] of themes.entries()) {
      const b = button(
        t.name,
        null,
        () => {
          d.close()
          select(index, side)
        },
        "pick",
        true,
      )
      b.append(dot(t.accent), el("span", "", t.name), swatches(t))
      if (index === sides[side]) b.setAttribute("aria-current", "true")
      d.append(b)
    }
  }
  function swatches(t) {
    const row = el("div", "swatches")
    for (const i of [9, 10, 11, 8, 1, 4]) {
      const mark = el("i")
      mark.style.setProperty("--color", t.ink[i])
      mark.title = data.syntax[i][0] + " · " + t.ink[i]
      row.append(mark)
    }
    return row
  }
  function paint(e, c) {
    const vars = {
      ed: "editor.background",
      side: "sideBar.background",
      sideInk: "sideBar.foreground",
      sideBorder: "sideBar.border",
      edge: "panel.border",
      chrome: "editorGroupHeader.tabsBackground",
      selected: "list.activeSelectionBackground",
      selectedInk: "list.activeSelectionForeground",
      hover: "list.hoverBackground",
      text: "editor.foreground",
      accent: "focusBorder",
      sub: "descriptionForeground",
      num: "editorLineNumber.foreground",
      highlight: "editor.lineHighlightBackground",
      selection: "editor.selectionBackground",
    }
    for (const [k, v] of Object.entries(vars)) e.style.setProperty("--" + k, c[v])
  }
  function fileIcon(name) {
    const ext = name.split(".").pop()
    const info = {
      tsx: ["⚛", "#67defc"],
      jsx: ["⚛", "#67defc"],
      ts: ["TS", "#63b1ff"],
      css: ["#", "#a69afa"],
      js: ["JS", "#fada61"],
      html: ["<>", "#ff986f"],
      json: ["{}", "#ffe190"],
      Dockerfile: ["DK", "#66c9ff"],
    }
    const [label, color] = info[ext] || [ext.toUpperCase(), "#98bde5"]
    const b = el("span", "ft", label)
    b.style.setProperty("--file", color)
    if (["tsx", "jsx", "css"].includes(ext)) b.style.fontSize = "17px"
    return b
  }
  function drawCode(pre, t, sample, short = false) {
    const lines = t.examples[sample]
    for (const [i, parts] of lines.entries()) {
      if (short && ![2, 5, 6, 9, 10].includes(i)) continue
      const row = el("div")
      if (!short) row.append(el("b", "", i + 1))
      for (const [value, color] of parts) {
        const span = el("span", "", value)
        span.style.color = color
        if (!short) {
          span.title = color + " · click to copy"
          span.onclick = () => {
            if (!window.getSelection()?.toString()) copy(color)
          }
        }
        row.append(span)
      }
      pre.append(row)
    }
  }
  function pane(side) {
    const index = sides[historyMode ? 0 : side],
      t = themes[index]
    const version = historyMode && !side ? t.v1 : t,
      c = version.colors
    const box = el("section", "pane"),
      top = el("div", "title")
    paint(box, c)
    const name = button(t.name, null, () => choose(historyMode ? 0 : side), "name", true)
    name.append(dot(c.focusBorder), document.createTextNode(t.name), icon("ChevronDown"))
    const controls = el("div", "options")
    if (historyMode) controls.append(el("span", "version", "v" + (version.version || data.version)))
    else controls.append(swatches(t))
    controls.append(
      tool(single ? "Restore comparison" : "Expand theme", single ? "Minimize2" : "Maximize2", () => {
        if (side && !historyMode) sides.reverse()
        historyMode = false
        single = !single
        show()
      }),
    )
    top.append(name, controls)
    const editor = el("div", "editor"),
      area = el("div", "area")
    if (explorer) {
      const tree = el("aside")
      tree.append(el("h3", "", "EXPLORER"))
      const folder = el("div", "tree")
      folder.append(icon("ChevronDown"), "src")
      tree.append(folder)
      for (const f of files) {
        const item = button(
          f,
          null,
          () => {
            file = f
            show()
          },
          "",
          true,
        )
        item.append(fileIcon(f), f)
        if (f === file) item.setAttribute("aria-current", "true")
        tree.append(item)
      }
      editor.append(tree)
    }
    const tabs = el("div", "tabs")
    const open = files.slice(0, 3)
    if (!open.includes(file)) open.unshift(file)
    for (const f of open) {
      const tab = button(
        f,
        null,
        () => {
          file = f
          show()
        },
        "tab",
        true,
      )
      tab.append(fileIcon(f), f)
      if (f === file) {
        tab.setAttribute("aria-current", "true")
        tab.append(icon("X"))
      }
      tabs.append(tab)
    }
    const pre = el("pre")
    pre.tabIndex = 0
    pre.setAttribute("aria-label", file + " in " + t.name)
    drawCode(pre, version, file)
    area.append(tabs, pre)
    editor.append(area)
    const bottom = el("div", "bottom")
    const bg = button(c["editor.background"], "Copy", () => copy(c["editor.background"]), "")
    const info = button(
      version.min + "∶1 min",
      "Contrast",
      () => {
        inspected = index
        go("inspector")
      },
      "",
    )
    info.title = "Minimum TextMate text contrast on the editor background"
    const size = el("span", "", version.examples[file].length + " lines")
    bottom.append(bg, size, info)
    box.append(top, editor, bottom)
    return box
  }
  function playground() {
    const bar = el("div", "bar"),
      modes = el("div", "modes"),
      seg = el("div", "seg")
    for (const [key, glyph, label] of [
      ["single", "Square", "Single"],
      ["compare", "Columns2", "Compare"],
    ]) {
      const b = button(
        label,
        glyph,
        () => {
          single = key === "single"
          historyMode = false
          show()
        },
        "",
      )
      b.setAttribute("aria-pressed", !historyMode && single === (key === "single"))
      seg.append(b)
    }
    modes.append(seg)
    if (themes[sides[0]].v1) {
      const b = button("Versions", "Layers", () => {
        historyMode = !historyMode
        single = false
        show()
      })
      b.setAttribute("aria-pressed", historyMode)
      modes.append(b)
    }
    const opts = el("div", "options"),
      label = el("label")
    label.append(
      pick(
        files.map((f) => [f, f]),
        file,
        (f) => {
          file = f
          show()
        },
        "Code sample",
      ),
      icon("ChevronDown"),
    )
    const tree = button("Explorer", "PanelLeft", () => {
      explorer = !explorer
      show()
    })
    tree.setAttribute("aria-pressed", explorer)
    opts.append(label, tree, el("span", "divider"))
    if (!single && !historyMode)
      opts.append(
        tool("Swap themes", "ArrowRightLeft", () => {
          sides.reverse()
          show()
        }),
      )
    opts.append(
      tool("Shuffle themes", "Shuffle", () => {
        const next = (i) => (i + 1 + Math.floor(Math.random() * (themes.length - 1))) % themes.length
        sides[0] = next(sides[0])
        sides[1] = next(sides[0])
        show()
      }),
      tool("Copy comparison link", "Link2", () => copy(url())),
    )
    bar.append(modes, opts)
    const group = el("div", "panes" + (single ? " single" : ""))
    group.append(pane(0))
    if (!single) group.append(pane(1))
    const tip = el("div", "tip")
    const a = el("a", "", "Inspect tokens")
    a.href = "#inspector"
    a.onclick = () => {
      inspected = sides[0]
    }
    a.append(icon("ArrowRight"))
    tip.append(icon("Code2"), "Click a token to copy its color.", a)
    main.append(bar, group, tip)
  }
  function collection() {
    const grid = el("div", "tiles")
    for (const [index, t] of themes.entries()) {
      const tile = button(
        t.name,
        null,
        () => {
          single = true
          explorer = true
          historyMode = false
          sides[0] = index
          if (index === sides[1]) sides[1] = (index + 1) % themes.length
          go("playground")
        },
        "tile",
        true,
      )
      paint(tile, t.colors)
      const title = el("div", "line")
      title.append(t.name, swatches(t))
      const code = el("pre")
      drawCode(code, t, "Price.tsx", true)
      tile.append(code, title)
      grid.append(tile)
    }
    main.append(grid)
  }
  function inspect() {
    const t = themes[inspected]
    const rows = [
      ...data.ui.map((id, i) => ["Interface", id, t.ui[i], ""]),
      ...data.syntax.map(([id, scope], i) => ["TextMate", id, t.ink[i], [scope].flat().join(", ")]),
      ...data.semantic.map((id, i) => ["Semantic", id, t.semantic[i], ""]),
    ]
    const bar = el("div", "inspectbar")
    const search = el("input")
    search.type = "search"
    search.placeholder = "Search tokens, scopes or hex"
    search.value = filter
    search.setAttribute("aria-label", search.placeholder)
    const exportTheme = () => {
      const theme = {
        $schema: "vscode://schemas/color-theme",
        type: "dark",
        colors: t.colors,
        tokenColors: data.syntax.map(([name, scope, fontStyle], i) => ({
          name,
          scope,
          settings: { foreground: t.ink[i], fontStyle: fontStyle || undefined },
        })),
        semanticHighlighting: true,
        semanticTokenColors: Object.fromEntries(data.semantic.map((key, i) => [key, t.semantic[i]])),
      }
      const a = el("a")
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify(theme, null, 2) + "\n"], { type: "application/json" }),
      )
      a.download = "bagger-flow-" + t.id + ".json"
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    }
    bar.append(
      pick(
        themes.map((v, i) => [String(i), v.name]),
        String(inspected),
        (v) => {
          inspected = +v
          show()
        },
        "Inspect theme",
      ),
      pick(
        ["All", "Interface", "TextMate", "Semantic"].map((k) => [k, k === "All" ? "All tokens" : k]),
        group,
        (v) => {
          group = v
          draw()
        },
        "Token group",
      ),
      search,
      button("Export JSON", "Download", exportTheme),
    )
    const stats = el("div", "stats")
    for (const [label, value] of [
      ["Interface colors", data.ui.length],
      ["TextMate rules", data.syntax.length],
      ["Semantic rules", data.semantic.length],
      ["Min. text contrast", t.min + "∶1"],
    ]) {
      const cell = el("div", "stat")
      cell.append(el("b", "", value), label)
      stats.append(cell)
    }
    const note = el(
      "p",
      "desc",
      "Contrast uses the editor background for syntax. Interface colors depend on their surrounding surface. Select a value to copy it.",
    )
    const scroll = el("div", "scroll"),
      table = el("table"),
      head = el("thead"),
      tr = el("tr"),
      body = el("tbody")
    for (const s of ["Token", "Group", "Color or style", "Contrast"]) tr.append(el("th", "", s))
    head.append(tr)
    table.append(head, body)
    scroll.append(table)
    const lum = (hex) =>
      [0.2126, 0.7152, 0.0722].reduce((s, w, i) => {
        const v = parseInt(hex.slice(i * 2 + 1, i * 2 + 3), 16) / 255
        return s + w * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
      }, 0.05)
    function draw() {
      body.replaceChildren()
      for (const [kind, id, style, detail] of rows) {
        const color = typeof style === "string" ? style : style.foreground
        const caption = color || JSON.stringify(style)
        if (
          (group !== "All" && kind !== group) ||
          !(id + " " + caption + " " + detail).toLowerCase().includes(filter.toLowerCase().trim())
        )
          continue
        const row = el("tr"),
          name = el("td", "", id),
          swatch = el("td")
        if (detail) name.append(el("small", "", detail))
        const b = button(caption, null, () => copy(caption), "")
        if (color) {
          const chip = el("i", "tone")
          chip.style.background = color
          b.prepend(chip)
        }
        swatch.append(b)
        const ratio = color && kind !== "Interface" ? lum(color) / lum(t.colors["editor.background"]) : null
        row.append(
          name,
          el("td", "", kind),
          swatch,
          el("td", "", ratio ? Math.max(ratio, 1 / ratio).toFixed(2) + "∶1" : "—"),
        )
        body.append(row)
      }
      if (!body.children.length) {
        const row = el("tr"),
          msg = el("td", "", "No tokens match this filter.")
        msg.colSpan = 4
        row.append(msg)
        body.append(row)
      }
      scroll.scrollTop = 0
    }
    search.oninput = () => {
      filter = search.value
      draw()
    }
    main.append(bar, stats, note, scroll)
    draw()
  }
  window.addEventListener("hashchange", () => {
    show()
    window.scrollTo(0, 0)
  })
  show()
}
for (const btn of document.querySelectorAll("[data-icon]")) btn.prepend(icon(btn.dataset.icon))
$("#install").onclick = install
$("#dialog").onclick = (e) => {
  if (e.target === $("#dialog") && !e.target.matches(":hover")) e.target.close()
}
wave()
window.addEventListener("resize", wave)
async function init() {
  const raw = Uint8Array.from(atob(archive), (c) => c.charCodeAt(0))
  const stream = new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))
  start(await new Response(stream).json())
}
init().catch((err) => {
  $("#content").textContent = "The theme data couldn’t load. Try a current browser or refresh the page."
  console.error(err)
})
