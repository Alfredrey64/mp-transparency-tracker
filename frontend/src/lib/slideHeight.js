// Opening and closing a box that pushes the page down, smoothly. Animating the box's own height lays the whole page out again on every frame, which stutters on a heavy page.
// Here the page takes its final shape once; then the box is uncovered (clip-path) while everything below it starts where it was and glides to where it now is (transform),
// which the browser can do without laying anything out.
//
// `el` is in the page at the taller of its two heights. `from` and `to` are the heights it should appear to have, in CSS px; 0 means "not there at all", so the gap the
// layout puts above it is given back too. Returns { finished, release }: the last frame is held until release() is called, so a closing box can be taken away first.
export const SLIDE = { open: 360, shut: 280, easing: "cubic-bezier(0.32, 0.72, 0.24, 1)" };

const calm = () => document.documentElement.hasAttribute("data-calm") || Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

// The blocks that sit under `el`, at every level up to the page: its later siblings, its parent's later siblings, and so on. Ones beside it (another column) stay put, and
// so do ones too far down the page to be seen at either end of the move.
export function blocksBelow(el, reach = 0) {
  const out = [];
  for (let node = el; node && node !== document.body && node.parentElement; node = node.parentElement) {
    const floor = node.getBoundingClientRect().bottom - 2;
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      const box = next.getBoundingClientRect();
      if (!box.width && !box.height) continue;
      if (box.top < floor || box.top > window.innerHeight + reach) continue;
      const { position } = window.getComputedStyle(next);
      if (position === "fixed" || position === "sticky") continue;
      out.push(next);
    }
  }
  return out;
}

export function slideHeight(el, from, to, { radius = 0 } = {}) {
  const none = { finished: Promise.resolve(), release() {} };
  if (!el || typeof el.animate !== "function" || calm() || from === to) return none;
  const full = el.offsetHeight;
  if (!full) return none;
  const gap = parseFloat(window.getComputedStyle(el.parentElement).rowGap) || 0;
  const shift = (height) => (height <= 0 ? -(full + gap) : height - full);
  // a box with rounded corners keeps them as it grows; otherwise the cut is made wide of it, so shadows round a panel are not sliced off
  const clip = (height) => (radius ? `inset(0 0 ${Math.max(0, full - height)}px 0 round ${radius}px)` : `inset(-40px -40px ${height >= full ? -40 : full - height}px -40px)`);
  const opening = to > from;
  const timing = { duration: opening ? SLIDE.open : SLIDE.shut, easing: SLIDE.easing, fill: "both" };
  const running = [el.animate([{ clipPath: clip(from), opacity: from <= 0 ? 0.25 : 1 }, { clipPath: clip(to), opacity: to <= 0 ? 0 : 1 }], timing)];
  for (const block of blocksBelow(el, Math.abs(to - from) + 80)) {
    running.push(block.animate([{ transform: `translateY(${shift(from)}px)` }, { transform: `translateY(${shift(to)}px)` }], { ...timing, composite: "add" }));
  }
  return {
    finished: Promise.all(running.map((a) => a.finished)).then(() => {}, () => {}),
    release: () => running.forEach((a) => a.cancel()),
  };
}
