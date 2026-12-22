import image from "@11ty/eleventy-img"
import { imageSize } from "image-size"
import { existsSync, readFileSync } from "node:fs"
import * as path from "path"

const thumbnailWidth = 300

const imageMetadata = src => {
  const options = {
    widths: [thumbnailWidth],
    formats: ["jpeg"],
    urlPath: "/images/",
    outputDir: "./_site/images/",
    filenameFormat: function (hash, src, width, format, _options) {
      const { name } = path.parse(src)
      return `${name}-${hash}-${width}.${format}`
    }
  }
  return image(src, options)
}

function relativeFile(src, page) {
  return path.join(path.parse(page.inputPath).dir, src)
}

function relativeFileFilter(src) {
  return path.join(this.context.environments.page.url, src)
}

async function findThumbnail(src, page = this.page) {
  const metadata = await imageMetadata(relativeFile(src, page))

  return metadata.jpeg
    ?.filter(img => img.width <= thumbnailWidth)
    ?.sort((img1, img2) => img2.width - img1.width)
    .find(() => true)
}

function findImage(src, page = this.page) {
  const filename = relativeFile(src, page)
  const dimensions = imageSize(readFileSync(filename))

  return {
    width: dimensions.width,
    height: dimensions.height,
    url: `${path.join(page.url, src)}`
  }
}

async function thumbnail(src, alt, page = this.page) {
  const thumbnail = await findThumbnail(src, page)

  if (!thumbnail) {
    return
  }
  return `<img src="${thumbnail.url}" alt="${alt}" width="${thumbnail.width}" height="${thumbnail.height}">`
}

function imageUrl(src, page = this.page) {
  const image = findImage(src, page)
  return image.url
}

// OpenGraph image of a page: the post thumbnail if one exists, otherwise a
// fallback portrait (social platforms cannot rasterize SVG, so those fall back
// too). Includes real pixel dimensions so platforms can pre-layout share cards,
// and an alt text for the fallback (templates use the page title for post images).
function metaImage(thumbnailData, page = this.page) {
  if (page.inputPath?.endsWith("/index.md")) {
    const filename = thumbnailData || "thumbnail.jpg"
    const file = relativeFile(filename, page)
    if (!filename.endsWith(".svg") && existsSync(file)) {
      const { width, height } = imageSize(readFileSync(file))
      return { url: path.join(page.url, filename), width, height }
    }
  }

  const { width, height } = imageSize(readFileSync("images/me-2021.jpg"))
  return { url: "/images/me-2021.jpg", width, height, alt: "Andreas Mausch" }
}

async function clickableThumbnail(src, alt, page = this.page) {
  const img = await thumbnail(src, alt, page)
  const largestImageUrl = imageUrl(src, page)
  return `<a href="${largestImageUrl}" target="_blank">${img}</a>`
}

function imageShortcode(src, alt, page = this.page) {
  const image = findImage(src, page)
  return `<img src="${image.url}" width="${image.width}" height="${image.height}" alt="${alt}">`
}

function videoShortcode(src, type, attributes = "autoplay muted loop") {
  const url = `${path.join(this.page.url, src)}`
  return `<video preload="auto" ${attributes}>
    <source src="${url}" type="${type}"></source>
  </video>`
}

async function carousel(srcs) {
  if (!srcs || srcs.length === 0) {
    throw new Error("srcs is undefined or empty")
  }

  let slider = "<div class=\"swiffy-slider slider-indicators-sm slider-indicators-outside slider-indicators-round slider-indicators-highlight slider-nav-visible slider-nav-touch slider-nav-dark slider-nav-chevron slider-item-ratio-contain\">"
  slider += "<ul class=\"slider-container\">"
  for (const thumbnail of await Promise.all(srcs.map(src => clickableThumbnail(src, "Slider image", this.context.environments.page)))) {
    slider += `<li>${thumbnail}</li>`
  }
  slider += "</ul>"

  slider += "<button type=\"button\" class=\"slider-nav\"></button>"
  slider += "<button type=\"button\" class=\"slider-nav slider-nav-next\"></button>"

  slider += "<div class=\"slider-indicators\">"
  srcs.forEach((_src, index) => {
    slider += "<button"
    if (index === 0) {
      slider += " class=\"active\""
    }
    slider += "></button>"
  })
  slider += "</div>"
  slider += "</div>"

  return slider
}

function comparison(beforeName, afterName, page = this.page) {
  const before = findImage(beforeName, page)
  const after = findImage(afterName, page)

  if (!before || !after) {
    throw new Error(`comparison: before (${before}) or after (${after}) not found`)
  }

  let comparison = "<div class=\"image-comparison-slider\">"
  comparison += "<img-comparison-slider>"
  comparison += `<img slot="first" src="${before.url}" width="${before.width}" height="${before.height}" style="max-height: 80vh" />`
  comparison += `<img slot="second" src="${after.url}"  width="${after.width}" height="${after.height}" style="max-height: 80vh" />`
  comparison += "<svg slot=\"handle\" class=\"image-comparison-slider-handle\" xmlns=\"http://www.w3.org/2000/svg\" width=\"125\" viewBox=\"-8 -3 16 6\">"
  comparison += "<path stroke=\"#777\" d=\"M -5 -2 L -7 0 L -5 2 M -5 -2 L -5 2 M 5 -2 L 7 0 L 5 2 M 5 -2 L 5 2\" stroke-width=\"1\" fill=\"currentColor\" vector-effect=\"non-scaling-stroke\"></path>"
  comparison += "</svg>"
  comparison += "</img-comparison-slider>"
  comparison += "</div>"

  return comparison
}

export {
  relativeFile,
  relativeFileFilter,
  thumbnail,
  clickableThumbnail,
  imageShortcode,
  imageUrl,
  metaImage,
  carousel,
  comparison,
  videoShortcode
}
