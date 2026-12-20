const assert = require("node:assert/strict")

function luminance(hex) {
  return [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255
    return sum + weight * (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  }, 0)
}

function contrast(a, b) {
  const l = luminance(a) + .05, r = luminance(b) + .05
  return Math.max(l, r) / Math.min(l, r)
}

function validate(theme, name) {
  const c = theme.colors
  function check(fg, bg, label, min = 4.5) {
    assert(/^#[a-f\d]{6}$/i.test(fg) && /^#[a-f\d]{6}$/i.test(bg), name + " invalid opaque color for " + label)
    const ratio = contrast(fg, bg)
    assert(ratio >= min, name + " " + label + " contrast " + ratio.toFixed(2) + " below " + min)
  }
  for (const rule of theme.tokenColors) check(rule.settings.foreground, c["editor.background"], rule.name)
  for (const [key, value] of Object.entries(theme.semanticTokenColors)) {
    if (typeof value === "string" || value.foreground)
      check(value.foreground || value, c["editor.background"], key)
  }
  for (const group of ["editor", "sideBar", "button", "activityBarBadge", "badge", "input", "terminal",
    "statusBar", "editorWidget", "quickInput", "menu", "activityBar", "banner", "checkbox", "dropdown"]) {
    check(c[group + ".foreground"], c[group + ".background"], group)
  }
  for (const [fg, bg] of [
    ["button.foreground", "button.hoverBackground"], ["button.secondaryForeground", "button.secondaryBackground"],
    ["tab.inactiveForeground", "tab.inactiveBackground"], ["tab.activeForeground", "tab.activeBackground"],
    ["list.activeSelectionForeground", "list.activeSelectionBackground"], ["input.placeholderForeground", "input.background"],
    ["editorCodeLens.foreground", "editor.background"], ["activityBar.inactiveForeground", "activityBar.background"],
    ["editorSuggestWidget.selectedForeground", "editorSuggestWidget.selectedBackground"],
  ]) check(c[fg], c[bg], fg)
  check(c["editorLineNumber.foreground"], c["editor.background"], "line numbers", 3)
  for (const key of Object.keys(c)) {
    if (/^terminal\.ansi(?!Black)/.test(key)) check(c[key], c["terminal.background"], key)
    if (/^gitDecoration\./.test(key)) check(c[key], c["sideBar.background"], key)
  }
}

module.exports = { validate, contrast, luminance }
