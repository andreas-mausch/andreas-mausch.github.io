// Wraps tables in a scroll container so that wide tables overflow within
// that container instead of the page. Applying this at render time instead
// of from a client-side script keeps horizontal scrolling working without
// JavaScript.
export default function tableScroll(md, _options = {}) {
  md.renderer.rules.table_open = (tokens, idx, options, env, self) =>
    `<div class="table-scroll">${self.renderToken(tokens, idx, options)}`

  md.renderer.rules.table_close = (tokens, idx, options, env, self) =>
    `${self.renderToken(tokens, idx, options)}</div>`
}
