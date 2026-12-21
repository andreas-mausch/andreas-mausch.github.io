export function tocScrollSpy(): void {
  const rail = document.querySelector<HTMLElement>(".post-toc")
  if (rail === null) {
    return
  }

  // Associate headings with their table of contents entries directly by id.
  // Resolving the entries' hrefs instead would require undoing the percent
  // encoding that the table of contents applies, which does not round-trip
  // for ids that contain percent signs themselves.
  const headings = [...document.querySelectorAll<HTMLElement>("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]")]
    .map(heading => ({ heading, link: rail.querySelector<HTMLAnchorElement>(`a[href="#${CSS.escape(heading.id)}"]`) }))
    .filter((entry): entry is { heading: HTMLElement; link: HTMLAnchorElement } => entry.link !== null)

  if (headings.length === 0) {
    return
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // The status bar (mobile) shows the current section; its initial text is
  // the fallback label used when no section is current yet.
  const barText = rail.querySelector(".post-toc-current")
  const defaultLabel = barText?.textContent ?? ""

  let lastActive: HTMLAnchorElement | null = null
  let ticking = false

  const update = (): void => {
    ticking = false

    // A section is current once its heading has crossed the top edge of the
    // viewport. The one pixel tolerance absorbs sub-pixel scroll positions
    // produced by fractional device pixel ratios and zoom levels.
    const threshold = 1
    let activeIndex = -1
    headings.forEach((entry, index) => {
      if (entry.heading.getBoundingClientRect().top <= threshold) {
        activeIndex = index
      }
    })

    // Headings close to the document end can never reach the threshold
    // because there is nothing below to scroll past. Once the page bottom is
    // reached, light up the last entry instead of an earlier one.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      activeIndex = headings.length - 1
    }

    const activeLink = activeIndex >= 0 ? headings[activeIndex].link : null
    if (activeLink === lastActive) {
      return
    }
    lastActive = activeLink
    barText?.replaceChildren(activeLink ? activeLink.textContent?.trim() ?? defaultLabel : defaultLabel)

    rail.querySelectorAll(".toc-active").forEach(el => el.classList.remove("toc-active"))
    rail.querySelectorAll(".toc-parent-active").forEach(el => el.classList.remove("toc-parent-active"))

    if (activeLink === null) {
      return
    }

    activeLink.classList.add("toc-active")

    // Mark the enclosing sections (skipping the active entry's own item) so
    // deeper headings also light up their parents.
    let parentItem = activeLink.parentElement?.closest("li")?.parentElement?.closest("li")
    while (parentItem !== null && parentItem !== undefined) {
      parentItem.classList.add("toc-parent-active")
      parentItem = parentItem.parentElement?.closest("li")
    }

    // Keep the active entry visible inside the scrollable rail without
    // scrolling the page itself.
    const railRect = rail.getBoundingClientRect()
    const linkRect = activeLink.getBoundingClientRect()
    if (linkRect.top < railRect.top || linkRect.bottom > railRect.bottom) {
      const desiredTop = rail.scrollTop + linkRect.top - railRect.top - rail.clientHeight / 2 + linkRect.height / 2
      rail.scrollTo({
        top: Math.max(0, desiredTop),
        behavior: prefersReducedMotion ? "auto" : "smooth"
      })
    }
  }

  document.addEventListener("scroll", () => {
    if (!ticking) {
      ticking = true
      window.requestAnimationFrame(update)
    }
  }, { passive: true })

  // Direct navigation to a fragment does not necessarily produce a scroll
  // event after the script has been initialised.
  window.addEventListener("hashchange", () => window.requestAnimationFrame(update))

  update()
}
