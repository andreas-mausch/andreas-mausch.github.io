import { swiffyslider } from "swiffy-slider"
import "img-comparison-slider/dist/index"
import { copyToClipboard } from "./_copy-to-clipboard"
import { tocScrollSpy } from "./_toc-scroll-spy"
import { syncTocDisclosure } from "./_toc-disclosure"

window.swiffyslider = swiffyslider

window.addEventListener("load", () => {
  window.swiffyslider.init()
  copyToClipboard()
  tocScrollSpy()
  syncTocDisclosure()
})
