// Keeps something where it is on the screen while the page changes above it (a box closing higher up as the next one opens), so what was just pressed does not leap
// out from under the finger. It stops the moment the reader scrolls for themselves.
export function holdPlace(el, ms = 450, win = window) {
  const start = el.getBoundingClientRect().top;
  const until = win.performance.now() + ms;
  let frame = 0;
  const events = ["wheel", "touchstart", "keydown"];
  const stop = () => {
    win.cancelAnimationFrame(frame);
    for (const name of events) win.removeEventListener(name, stop);
  };
  const keep = () => {
    if (!el.isConnected) return stop();
    const moved = el.getBoundingClientRect().top - start;
    if (Math.abs(moved) >= 1) win.scrollBy({ top: moved, behavior: "instant" });
    if (win.performance.now() < until) frame = win.requestAnimationFrame(keep);
    else stop();
  };
  for (const name of events) win.addEventListener(name, stop, { passive: true });
  frame = win.requestAnimationFrame(keep);
  return stop;
}
