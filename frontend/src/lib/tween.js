// A small number tween for the count-ups: runs `onUpdate` with a value that eases from one number to another over `duration` seconds, then `onComplete`. It replaces the full animation engine
// that used to be loaded on every first visit just to count up a few figures. Returns { stop }. Easing is a CSS-style cubic-bezier, given as four numbers or a name.
const NAMED = { easeOut: [0, 0, 0.58, 1], easeInOut: [0.42, 0, 0.58, 1], linear: null };

// Solves the bezier for the progress (y) at a given time fraction (x) by a few steps of Newton's method, falling back to bisection.
function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t) => ((ax * t + bx) * t + cx) * t;
  const sy = (t) => ((ay * t + by) * t + cy) * t;
  const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
  return (x) => {
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sx(t) - x;
      if (Math.abs(err) < 1e-5) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 24; i++) { const v = sx(t); if (Math.abs(v - x) < 1e-5) break; if (v < x) lo = t; else hi = t; t = (lo + hi) / 2; }
    return sy(t);
  };
}

export function tween(from, to, { duration = 1, ease = "easeOut", onUpdate, onComplete } = {}) {
  const curve = Array.isArray(ease) ? ease : NAMED[ease] ?? NAMED.easeOut;
  const shape = curve ? bezier(...curve) : (x) => x;
  let frame = 0, live = true, start = 0;
  const tick = (now) => {
    if (!live) return;
    if (!start) start = now;
    const p = Math.min(1, (now - start) / (duration * 1000));
    onUpdate?.(from + (to - from) * shape(p));
    if (p < 1) frame = requestAnimationFrame(tick);
    else { live = false; onComplete?.(); }
  };
  frame = requestAnimationFrame(tick);
  return { stop: () => { live = false; cancelAnimationFrame(frame); } };
}
