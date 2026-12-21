// Controls the table of contents details element: open where the stylesheet
// renders the contents as a sticky side rail, collapsed where it renders as
// a bottom sheet. The layout is detected through the applied positioning so
// the media query breakpoint is not duplicated in script.
export function syncTocDisclosure(): void {
  const rail = document.querySelector<HTMLElement>(".post-toc")
  const details = rail?.querySelector("details")
  if (!rail || !details) {
    return
  }

  const isRailLayout = (): boolean => getComputedStyle(rail).position === "sticky"

  let railLayout: boolean | null = null
  const sync = (): void => {
    const nextRailLayout = isRailLayout()
    if (nextRailLayout !== railLayout) {
      railLayout = nextRailLayout
      details.open = nextRailLayout
    }
  }

  window.addEventListener("resize", () => window.requestAnimationFrame(sync))

  // Jumping to a section is the end of the sheet's job: dismiss it so the
  // target section is immediately visible.
  details.addEventListener("click", event => {
    const target = event.target
    if (target instanceof Element && target.closest("a[href^='#']") !== null && !isRailLayout()) {
      details.open = false
    }
  })

  // Tapping the dimmed area outside the sheet closes it. This cannot be
  // solved with a label element: details is not a labelable element.
  const backdrop = rail.querySelector(".post-toc-backdrop")
  backdrop?.addEventListener("click", () => {
    if (!isRailLayout()) {
      details.open = false
    }
  })

  sync()
}
