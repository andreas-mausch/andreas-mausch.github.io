import iconism from "iconism"
import { mkdirp } from "mkdirp"
import { createHash } from "node:crypto"
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"

async function generateIconFont() {
  const output = "./_site/styles/icons/"
  const cache = "./_site/.cache"
  const manifest = `${cache}/icon-font`
  const config = readFileSync("./icon-font.json", "utf8")
  const cssTemplate = "./eleventy/icon-font.css.ejs"
  const inputs = [
    config,
    readFileSync(import.meta.filename, "utf8"),
    readFileSync(cssTemplate, "utf8"),
    readFileSync("./package-lock.json", "utf8"),
    ...JSON.parse(config).map(icon => readFileSync(icon.path, "utf8"))
  ]
  const hash = createHash("sha256").update(JSON.stringify(inputs)).digest("hex")
  const files = ["iconism.ttf", "iconism.woff2", "iconism.css"]

  if (existsSync(manifest) && readFileSync(manifest, "utf8") === hash &&
      files.every(file => existsSync(`${output}${file}`))) {
    return
  }

  mkdirp.sync(output)
  mkdirp.sync(cache)
  rmSync(`${output}.cache-sha256`, { force: true })
  rmSync(manifest, { force: true })
  await iconism({
    output,
    types: ["ttf", "woff2"],
    assets: ["css"],
    // our own CSS template instead of iconism's broken default,
    // see the comment in eleventy/icon-font.css.ejs
    templates: { css: cssTemplate },
    debug: true,
    prefix: "icon",
    input: "./icon-font.json"
  })
  writeFileSync(manifest, hash)
}

export default (eleventyConfig, _options = {}) => {
  eleventyConfig.on("eleventy.before", generateIconFont)
}

if (import.meta.main) {
  await generateIconFont()
}
