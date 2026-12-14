// The whole page is scaled with CSS zoom (lib/display.js): on a big screen so the layout fills it, and when a visitor picks larger text.
//
// Under zoom the browser speaks two kinds of pixel. What is measured on screen (getBoundingClientRect, clientX and clientY, innerWidth, innerHeight, scrollY) is in screen pixels.
// What styles are written in, and what offsetWidth, clientWidth, scrollLeft and a ResizeObserver report, is in the page's own pixels, before scaling. Anything measured on screen
// and then written back into a style, a canvas or an SVG has to be divided by the scale, or it lands that many times too far out. `toCss` does that.
export const uiZoom = () => (typeof document !== "undefined" && parseFloat(document.documentElement.style.zoom)) || 1;
export const toCss = (n) => n / uiZoom();
