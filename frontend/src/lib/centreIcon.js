// Puts a drawn icon in the middle of the tile that holds it. An icon is drawn inside a square, but what is drawn inside it is rarely in the middle of that square (a
// document is a little left, a building a little low), so in a tile it can look pushed to one side. Used as a `ref` on the tile: it looks at where the visible shapes
// of the icon sit against the middle of the tile, once the tile has a size, and moves the icon by the difference. The move is written as a share of the icon's own size,
// so it stays right when the icon is drawn larger or smaller at another screen width.

const SHAPES = "path,circle,rect,line,polyline,polygon,ellipse";
// More than this share of the icon's size means the measurement is not trustworthy (an icon of a few faint pieces), so it is left where it is.
const LIMIT = 0.2;

// The box around everything of the icon that can be seen, or null. Hidden, faint and defining parts (glows, gradients, masks) are not part of what the eye sees.
function seen(svg) {
  let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
  for (const el of svg.querySelectorAll(SHAPES)) {
    if (el.closest("defs,mask,clipPath")) continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || Number(cs.opacity) < 0.3) continue;
    const bare = (cs.fill === "none" || Number(cs.fillOpacity) < 0.3) && (cs.stroke === "none" || Number(cs.strokeOpacity) < 0.3 || parseFloat(cs.strokeWidth) === 0);
    if (bare) continue;
    const g = el.getBoundingClientRect();
    if (g.width === 0 && g.height === 0) continue;
    l = Math.min(l, g.left); t = Math.min(t, g.top); r = Math.max(r, g.right); b = Math.max(b, g.bottom);
  }
  return Number.isFinite(l) ? { l, t, r, b } : null;
}

export function centreIn(holder) {
  const svg = holder.querySelector("svg");
  if (!svg) return false;
  const h = holder.getBoundingClientRect();
  const s = svg.getBoundingClientRect();
  if (h.width < 8 || h.height < 8 || s.width < 4 || s.height < 4) return false;
  const box = seen(svg);
  if (!box) return true;
  const dx = (box.l + box.r) / 2 - (h.left + h.right) / 2;
  const dy = (box.t + box.b) / 2 - (h.top + h.bottom) / 2;
  const x = -dx / s.width;
  const y = -dy / s.height;
  if (Math.abs(x) > LIMIT || Math.abs(y) > LIMIT) return true;
  // The CSS `translate` property is separate from `transform`, which some icons animate.
  svg.style.translate = `${(x * 100).toFixed(2)}% ${(y * 100).toFixed(2)}%`;
  return true;
}

// `ref={centred}` on the element that holds the icon.
export function centred(holder) {
  if (!holder || typeof ResizeObserver === "undefined") return undefined;
  const watch = new ResizeObserver(() => { if (centreIn(holder)) watch.disconnect(); });
  watch.observe(holder);
  return () => watch.disconnect();
}
