#!/usr/bin/env node
// Publish the reviewed package in order. Never rebuild between registries.
const { execFileSync } = require("node:child_process")
const { existsSync } = require("node:fs")
const { name, version } = require("../package.json")

const file = name + "-" + version + ".vsix"
const target = process.argv[2] || "both"
const stores = [
  { id: "vscode", bin: "vsce", args: ["publish", "--packagePath", file], token: "VSCE_PAT" },
  { id: "ovsx", bin: "ovsx", args: ["publish", file], token: "OVSX_PAT" },
]
const selected = stores.filter(s => target === "both" || target === s.id)
if (!selected.length || process.argv.length > 3) throw new Error("Expected vscode, ovsx or both")
if (!existsSync(file)) throw new Error("Build and review " + file + " before publishing.")
for (const { token } of selected) {
  if (!process.env[token]) throw new Error("Missing " + token)
}
const { VSCE_PAT, OVSX_PAT, ...env } = process.env
execFileSync("npm", ["test"], { stdio: "inherit", env })
for (const { id, bin, args, token } of selected) {
  console.log("Publishing " + file + " to " + id)
  execFileSync(bin, args, { stdio: "inherit", env: { ...env, [token]: process.env[token] } })
}
