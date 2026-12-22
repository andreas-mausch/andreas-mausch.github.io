import { JSDOM } from "jsdom"

const maxLength = 160

// Plain-text preview of rendered HTML for meta description and OpenGraph tags.
// Prefers the article body over surrounding page chrome (post headers, tag lists).
export default function excerpt(html) {
  const body = new JSDOM(`<body>${html}</body>`).window.document.body
  const root = body.querySelector("article.post") ?? body

  const text = root.textContent
    .replace(/\s+/g, " ")
    .trim()

  if (text.length <= maxLength) {
    return text
  }

  const cut = text.slice(0, maxLength)
  return `${cut.slice(0, Math.max(0, cut.lastIndexOf(" ")))}…`
}
