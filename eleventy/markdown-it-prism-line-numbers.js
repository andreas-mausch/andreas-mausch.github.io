import Token from "markdown-it/lib/token.mjs"

// Split the token tree, preserving nested token types and aliases on each line.
function splitLines(value, prism) {
  if (typeof value === "string") {
    return value.split("\n").map(line => [line])
  }
  if (!Array.isArray(value)) {
    return splitLines(value.content, prism)
      .map(line => [new prism.Token(value.type, line, value.alias)])
  }

  const lines = [[]]
  for (const token of value) {
    const [first, ...remaining] = splitLines(token, prism)
    lines[lines.length - 1].push(...first)
    lines.push(...remaining)
  }
  return lines
}

export default function (md, { prism }) {
  md.renderer.rules.fence = function (tokens, idx, options, _env, self) {
    const token = tokens[idx]
    // markdown-it-prism resolves the language and loads its grammar before rendering.
    const language = token.info.trim()
    const grammar = prism.languages[language]
    const highlightedTokens = grammar
      ? prism.tokenize(token.content, grammar)
      : token.content
    const lines = splitLines(highlightedTokens, prism)
    if (token.content.endsWith("\n")) {
      lines.pop()
    }
    const html = lines.map(line => {
      const highlighted = prism.Token.stringify(prism.util.encode(line), language)
      return `<span class="highlight-line">${highlighted}</span>`
    }).join("\n")

    // Render a separate token so repeated renders do not mutate the source attrs.
    const code = new Token("code", "code", 0)
    code.attrs = token.attrs?.map(attribute => [...attribute]) || []
    if (language) {
      code.attrJoin("class", options.langPrefix + language)
    }
    const start = code.attrGet("data-linenumber-start")
    if (start !== null && /^\d+$/.test(start)) {
      code.attrs.splice(code.attrIndex("data-linenumber-start"), 1)
      const style = code.attrGet("style")
      code.attrSet("style", `${style ? style + "; " : ""}counter-set: lineNumber ${Number(start) - 1};`)
    }
    const pre = new Token("pre", "pre", 0)
    if (language) {
      pre.attrSet("class", options.langPrefix + language)
    }
    return `<pre${self.renderAttrs(pre)}><code${self.renderAttrs(code)}>${html}</code></pre>\n`
  }
}
