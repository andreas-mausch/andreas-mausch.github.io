import slugify from "@sindresorhus/slugify"
import { date, isoDateTime } from "./dates.js"
import postThumbnail from "./post-thumbnail.js"

const escapeHtml = value => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll("\"", "&quot;")

// Renders one post card, shared by the homepage “Latest writing” list and the blog
// listing. Built in JavaScript because Nunjucks {% include %} is synchronous and would
// silently drop the async thumbnail rendering.
export default async post => {
  const thumbnail = await postThumbnail(post) ?? ""
  const tagItems = (post.data.tags ?? [])
    .filter(tag => tag !== "post")
    // Mirrors the tag page permalink in tags.njk: urlSafeTag filter followed by the slugify filter
    .map(tag => `    <li><a href="/blog/tags/${slugify(tag.replace(/\+\+/g, " plus plus"))}/">${escapeHtml(tag)}</a></li>`)
    .join("\n")
  const tags = tagItems ? `\n  <ul class="post-card-tags">\n${tagItems}\n  </ul>\n` : ""

  return `<li class="post-card${post.data.draft ? " post-card-draft" : ""}">
  <div class="post-card-thumbnail">${thumbnail}</div>
  <div class="post-card-content">
    <time class="post-card-date" datetime="${isoDateTime(post.date)}">${date(post.date)}</time>
    <a class="post-card-title" href="${post.url}">${escapeHtml(post.data.title)}</a>${tags}
  </div>
</li>`
}
