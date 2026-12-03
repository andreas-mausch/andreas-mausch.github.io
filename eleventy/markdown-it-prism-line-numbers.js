export default function (md, _options = {}) {
  const originalFence = md.renderer.rules.fence || function (tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options)
  }
  const originalHighlight = md.options.highlight

  md.renderer.rules.fence = function (tokens, idx, options, env, self) {
    const previousHtml = originalFence(tokens, idx, options, env, self)
    return previousHtml.replace(/<pre><code\b([^>]*)>/,
      (match, attributes) => {
        const className = attributes.match(/\bclass="([^"]*)"/)?.[1]
        return className ? `<pre class="${className}"><code${attributes}>` : match
      }).replace(/(<code.*?)(data-linenumber-start="(\d+)")(.*?>)/,
      (_match, g1, _g2, g3, g4) => `${g1}style="counter-set: lineNumber ${g3 - 1};"${g4}`)
  }

  md.options.highlight = function (text, lang) {
    const html = originalHighlight(text, lang)
    // Similar to: https://github.com/11ty/eleventy-plugin-syntaxhighlight/blob/7b7b547fff07f2e60d91c0a7ed3bba1938dbc057/src/markdownSyntaxHighlightOptions.js#L28
    // Prism tokens can span multiple lines. Close and reopen their spans
    // at line boundaries so each line wrapper remains valid HTML.
    const spans = []
    const balancedHtml = html.replace(/<span\b[^>]*>|<\/span>|\n/g, tag => {
      if (tag === "\n") {
        return "</span>".repeat(spans.length) + "\n" + spans.join("")
      }
      if (tag === "</span>") {
        spans.pop()
      } else {
        spans.push(tag)
      }
      return tag
    })
    const lines = balancedHtml.split("\n")
    if (text.endsWith("\n")) {
      lines.pop()
    }

    return lines
      .map(line => `<span class="highlight-line">${line}</span>`)
      .join("\n")
  }
}
