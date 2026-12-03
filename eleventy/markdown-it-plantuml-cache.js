import { createHash } from "node:crypto"
import fs from "node:fs"

export default function plantumlCache(markdown) {
  const render = markdown.renderer.rules.plantumlEx

  markdown.renderer.rules.plantumlEx = function (tokens, index, ...args) {
    const content = tokens[index].content
    // External includes can change independently of the diagram and JAR.
    if (/^\s*!(?:include\w*|import)\s+(?!<[^>]+>\s*$)/m.test(content)) {
      return render.call(this, tokens, index, ...args)
    }

    const hash = createHash("sha256").update(JSON.stringify([
      content,
      fs.readFileSync(import.meta.filename, "utf8"),
      fs.readFileSync("./package-lock.json", "utf8")
    ])).update(fs.readFileSync("./plantuml.jar")).digest("hex")
    const directory = "./_site/.cache/plantuml"
    const cached = `${directory}/${hash}.svg`

    if (fs.existsSync(cached)) {
      return fs.readFileSync(cached, "utf8")
    }

    const svg = String(render.call(this, tokens, index, ...args))
    if (svg.startsWith("<svg")) {
      fs.mkdirSync(directory, { recursive: true })
      fs.writeFileSync(cached, svg)
    }
    return svg
  }
}
