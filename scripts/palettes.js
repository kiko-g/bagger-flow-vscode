// Named overrides inherit from Navy. Use opaque sRGB for every role.
// Sidebar defaults to chrome. Tinted variants use a roughly 1% lightness trim.
// UI surfaces and syntax can share a hex value without becoming coupled.
const defaults = {
  editor: "#1d2532", chrome: "#18202c", accent: "#56b5ff",
  text: "#e1e9f5", muted: "#9eafc6", comment: "#99abc3",
  variable: "#edf2ff", parameter: "#ffdda6", property: "#ff91b5",
  control: "#c49aff", storage: "#76b7ff", callable: "#62edfc",
  type: "#50e4bb", string: "#80ec96", number: "#ffb47c",
  literal: "#ff85ab", tag: "#78baff", attribute: "#69e7ff",
  special: "#ff9f75", operator: "#bcaaff", punctuation: "#b2c2d9",
}

const variants = {
  "navy-blue": {
    name: "Navy", colors: { property: "#b4c8ed", valueAccent: "#ff91b5" },
    darker: { editor: "#0c121c", chrome: "#080d15", sidebar: "#111925" },
  },
  "weaponized-115": {
    name: "Weaponized 115",
    newGen: { sidebar: "#303338" },
    colors: {
      editor: "#25282c", chrome: "#1c1f23", accent: "#48f889",
      text: "#e4ece9", muted: "#a6b5b2", comment: "#9fafa9",
      control: "#58f594", storage: "#a6ef74", callable: "#77ddff",
      type: "#6cf2d5", string: "#e0f47e", number: "#ffac73",
      literal: "#ff94b0", tag: "#59f997", attribute: "#9fceff",
      property: "#99eacc", operator: "#a1e6af", parameter: "#ffd699",
    },
  },
  "cherry-rose": {
    name: "Cherry Rose",
    colors: {
      editor: "#31232d", chrome: "#261b24", sidebar: "#251a23", accent: "#ff6d97",
      text: "#f6e5ec", muted: "#c0a7b5", comment: "#c2a8b5",
      control: "#ff88b2", storage: "#ffa3bc", callable: "#85dcff",
      string: "#a6ebc6", type: "#e2adff", number: "#ffc186",
      tag: "#ff87a4", attribute: "#ffbb90", property: "#ffb5ce",
      literal: "#f1a4ff", operator: "#f6a4c6", parameter: "#ffe2c4",
      punctuation: "#d3b6c5",
    },
  },
  "mint-teal": {
    name: "Mint Teal",
    colors: {
      editor: "#193132", chrome: "#152829", sidebar: "#152728", accent: "#48e4c2",
      text: "#ddf2ef", muted: "#a0bcb8", comment: "#9bb9b4",
      control: "#5fe7cf", storage: "#7be1f7", callable: "#ffe195",
      type: "#8ef2c0", string: "#b2ef95", number: "#ffad85",
      literal: "#ff97b8", tag: "#66efc9", attribute: "#9ed5ff", property: "#a6e5f4",
      operator: "#89e8da", parameter: "#ffc3ac", punctuation: "#aed2ca",
    },
  },
  "lights-out-blue": {
    name: "Lights Out Blue",
    newGen: { sidebar: "#293850" },
    colors: {
      editor: "#131f30", chrome: "#101927", accent: "#599dff",
      control: "#88adff", storage: "#64d6ff", callable: "#53f1e7",
      type: "#b4a1ff", string: "#8cecb5", number: "#ffbc70",
      tag: "#72aaff", attribute: "#7feaff", property: "#a9c7ff",
      operator: "#86bdff", parameter: "#ffd79f",
    },
  },
  "lights-out-violet": {
    name: "Lights Out Violet",
    colors: {
      editor: "#211c33", chrome: "#191629", sidebar: "#191628", accent: "#ba8aff",
      text: "#eee7ff", muted: "#b4aacc", comment: "#ad9fca",
      control: "#d797ff", storage: "#ab9aff", callable: "#7ce6ff",
      type: "#f198d4", string: "#76e9b9", number: "#ffae85",
      tag: "#c292ff", attribute: "#ffa2df", property: "#d0baff",
      literal: "#ff97c5", operator: "#d5abff", punctuation: "#c3b9df",
    },
  },
  "petrol-blue": {
    name: "Petrol Blue",
    colors: {
      editor: "#1b3444", chrome: "#162c39", sidebar: "#162b38", accent: "#52d8ff",
      text: "#e3f2ff", muted: "#a3c0d0", comment: "#a5bfd0",
      control: "#75dffe", storage: "#83bfff", callable: "#80f7cf",
      type: "#ffd68c", string: "#bcf399", number: "#ffac99",
      literal: "#ffa3bc", tag: "#62e2ff", attribute: "#ffc0a5", property: "#a2e8ff",
      operator: "#95cfed", parameter: "#ffbbb0", punctuation: "#bdd6e6",
    },
  },
  "amber-dusk": {
    name: "Amber Dusk",
    colors: {
      editor: "#322b27", chrome: "#28221f", sidebar: "#27211e", accent: "#ffb454",
      text: "#f8ebd9", muted: "#c5b5a5", comment: "#c0b09e",
      control: "#ffa676", storage: "#ffd582", callable: "#8cdbed",
      type: "#c3e98e", string: "#abe6bc", number: "#e3abff",
      tag: "#ffb567", attribute: "#ffe099", property: "#ffbc99",
      literal: "#ff99af", operator: "#efbe94", parameter: "#ffe2b7",
      variable: "#fff2e1", punctuation: "#d7c6b7",
    },
  },
  "orchid": {
    name: "Orchid",
    colors: {
      editor: "#352942", chrome: "#2b2236", sidebar: "#2a2135", accent: "#ed95ff",
      text: "#f4eafa", muted: "#c3b2d3", comment: "#bfadcf",
      control: "#f4a1ff", storage: "#ff9ccd", callable: "#ffdb95",
      type: "#9fe1ff", string: "#85f2d3", number: "#c2b1ff",
      tag: "#fda5ea", attribute: "#c9b9ff", property: "#a1e7f2",
      literal: "#ffad93", operator: "#efb6fb", parameter: "#ffc5d4",
      punctuation: "#d7c4e7",
    },
  },
  "slate": {
    name: "Slate",
    colors: {
      editor: "#303947", chrome: "#272f3c", accent: "#a5c7ff",
      text: "#edf2fa", muted: "#b9c6d9", comment: "#b7c8dc",
      control: "#d2c2ff", storage: "#a4caff", callable: "#94e4ff",
      type: "#94eadb", string: "#b5e9ae", number: "#ffc38f",
      tag: "#adcfff", attribute: "#93e6eb", property: "#f5b2cb",
      literal: "#ffabc1", operator: "#bbccf1", parameter: "#f9dfad",
      special: "#ffb990", punctuation: "#c2cee0",
    },
  },
}

// Keep the original file and settings ID for each base palette. A different
// picker label can describe the edition without breaking saved preferences.
function catalog() {
  return Object.entries(variants).flatMap(([key, { name, colors, newGen, darker }]) => {
    const original = "Bagger Flow Dark: " + name
    function entry(suffix, edition, overrides) {
      const file = "themes/bagger-flow-dark--" + key + suffix + ".json"
      const tag = edition ? " (" + edition + ")" : ""
      const label = key === "navy-blue" && edition === "Darker" ? "Bagger Flow" : original + tag
      const contribution = { label, uiTheme: "vs-dark", path: file }
      if (edition === "Classic") contribution.id = original
      return { key, id: key + suffix, name: name + tag, edition, colors: { ...colors, ...overrides }, contribution }
    }
    if (darker) return [entry("-darker", "Darker", darker), entry("", "", {})]
    if (!newGen) return [entry("", "", {})]
    return [entry("", "Classic", {}), entry("-new-gen", "New Gen", newGen)]
  })
}

module.exports = { defaults, variants, catalog }
