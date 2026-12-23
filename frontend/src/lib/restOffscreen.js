// Endless animations (dotted lines that run, smoke, bobbing coins) keep the browser working even when they have been scrolled well out of view. This rests them there and
// wakes them before they come back. It only marks the element with data-away, which chrome.css reads, so a stylesheet that pauses or stops an animation itself still does.

const MARGIN = 300;
const EVERY = 1500;

// Is a box wholly outside the window, with room to spare on every side?
export function isAway(box, width, height, margin = MARGIN) {
  return box.bottom < -margin || box.top > height + margin || box.right < -margin || box.left > width + margin;
}

const endless = (animation) => Boolean(animation.animationName) && animation.effect?.getComputedTiming().iterations === Infinity;

export function restOffscreen() {
  if (typeof document === "undefined" || !document.getAnimations) return () => {};
  const resting = new Set();
  const away = (el) => isAway(el.getBoundingClientRect(), window.innerWidth, window.innerHeight);
  const look = () => {
    for (const el of resting) {
      if (el.isConnected && away(el)) continue;
      el.removeAttribute("data-away");
      resting.delete(el);
    }
    for (const animation of document.getAnimations()) {
      if (!endless(animation) || animation.playState !== "running") continue;
      const el = animation.effect.target;
      if (el && !resting.has(el) && away(el)) {
        el.setAttribute("data-away", "");
        resting.add(el);
      }
    }
  };
  let waiting = 0;
  const soon = () => { if (!waiting) waiting = window.setTimeout(() => { waiting = 0; look(); }, 120); };
  const timer = window.setInterval(look, EVERY);
  window.addEventListener("scroll", soon, { passive: true, capture: true });
  window.addEventListener("resize", soon);
  return () => {
    window.clearInterval(timer);
    window.clearTimeout(waiting);
    window.removeEventListener("scroll", soon, { capture: true });
    window.removeEventListener("resize", soon);
    for (const el of resting) el.removeAttribute("data-away");
    resting.clear();
  };
}

// For motion drawn frame by frame by the site's own code, which marking an element cannot reach: calls `frame(now)` on every frame while `el` is on or near the screen,
// and not at all while it is well away. Returns the way to stop it for good.
export function framesWhileNear(el, frame) {
  let id = 0;
  const tick = (now) => { id = requestAnimationFrame(tick); frame(now); };
  const start = () => { if (!id) id = requestAnimationFrame(tick); };
  const stop = () => { cancelAnimationFrame(id); id = 0; };
  const watch = typeof IntersectionObserver === "undefined" || !el ? null : new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { rootMargin: `${MARGIN}px` });
  if (watch) watch.observe(el);
  else start();
  return () => { watch?.disconnect(); stop(); };
}
