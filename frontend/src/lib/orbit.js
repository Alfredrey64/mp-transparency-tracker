// Where a satellite is on a tilted orbit, for the drawing of one going round the earth. `behind` is true on the far half of the orbit, and `hidden` when the earth is in the way.
export const ORBIT = { cx: 100, cy: 72, rx: 88, ry: 30, tilt: -18, globe: 36 };

export function orbitPoint(t, o = ORBIT) {
  const a = (o.tilt * Math.PI) / 180;
  const x = o.rx * Math.cos(t);
  const y = o.ry * Math.sin(t);
  const px = o.cx + x * Math.cos(a) - y * Math.sin(a);
  const py = o.cy + x * Math.sin(a) + y * Math.cos(a);
  const behind = Math.sin(t) < 0;
  return {
    x: px,
    y: py,
    behind,
    hidden: behind && Math.hypot(px - o.cx, py - o.cy) < o.globe,
    // nearer things are drawn larger
    scale: 0.82 + 0.18 * (Math.sin(t) + 1),
    toEarth: (Math.atan2(o.cy - py, o.cx - px) * 180) / Math.PI,
  };
}
