import fs from "fs"
import { createHash } from "node:crypto"
import { render } from "svg-term"
import { optimize } from "svgo"

import { relativeFile } from"./images.js"

export default function (src) {
  const file = relativeFile(src, this.page)
  if (!fs.existsSync(file)) {
    throw new Error(`asciinema file not found: ${file}`)
  }

  const input = fs.readFileSync(file, "utf8")
  const hash = createHash("sha256").update(JSON.stringify([
    input,
    fs.readFileSync(import.meta.filename, "utf8"),
    fs.readFileSync("./package-lock.json", "utf8")
  ])).digest("hex")
  const directory = "./_site/.cache/asciinema"
  const cached = `${directory}/${hash}.svg`

  if (fs.existsSync(cached)) {
    return fs.readFileSync(cached, "utf8")
  }

  const svg = optimize(render(input, {})).data
  fs.mkdirSync(directory, { recursive: true })
  fs.writeFileSync(cached, svg)
  return svg
}
