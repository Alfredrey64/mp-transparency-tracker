// The dot positions for the half-circle seat chart (components/Hemicycle.jsx).

// Dots sit on concentric arcs. They look evenly spread only when the space between neighbours on an arc is about the space between one arc and the next, so both
// the number of arcs and the number of dots on each follow from the number of seats. Sorting all the dots by angle keeps each party's dots together as a wedge.
const INNER = 0.42;
const radiiFor = (rows) => Array.from({ length: rows }, (_, i) => INNER + ((1 - INNER) * i) / (rows - 1));

// The number of arcs that brings the two spacings closest together for this many seats.
export function rowsFor(total) {
  let best = 1;
  let least = Infinity;
  for (let rows = 2; rows <= 18 && rows * 2 <= total; rows += 1) {
    const between = (1 - INNER) / (rows - 1);
    const along = (Math.PI * rows * (1 + INNER)) / 2 / (total - rows);
    const off = Math.abs(Math.log(along / between));
    if (off < least) { least = off; best = rows; }
  }
  return best;
}

export function hemicycleDots(total, rows = rowsFor(total)) {
  if (rows < 2 || total < rows * 2) return Array.from({ length: total }, (_, j) => ({ r: 1, a: Math.PI * (1 - (total === 1 ? 0.5 : j / (total - 1))) }));
  const radii = radiiFor(rows);
  const sum = radii.reduce((n, r) => n + r, 0);
  // an arc with n dots has n - 1 gaps, so the gaps are shared out by length, the leftovers going to the arcs that lost most in rounding down
  const exact = radii.map((r) => ((total - rows) * r) / sum);
  const counts = exact.map((x) => Math.floor(x) + 1);
  const spare = total - counts.reduce((n, c) => n + c, 0);
  exact.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, spare).forEach(([, i]) => { counts[i] += 1; });
  const dots = [];
  radii.forEach((r, i) => {
    const n = counts[i];
    for (let j = 0; j < n; j++) dots.push({ r, a: Math.PI * (1 - (n === 1 ? 0.5 : j / (n - 1))) });
  });
  dots.sort((p, q) => q.a - p.a || p.r - q.r);
  return dots;
}

// The radius of one dot, as a share of the outer arc's radius: a little under half of the tighter of the two spacings.
export function dotRadius(dots) {
  const arcs = [...new Set(dots.map((d) => d.r))].sort((a, b) => a - b);
  const along = Math.min(...arcs.map((r) => (Math.PI * r) / Math.max(1, dots.filter((d) => d.r === r).length - 1)));
  const between = arcs.length > 1 ? arcs[1] - arcs[0] : along;
  return Math.min(along, between) * 0.41;
}

// The drawing's frame, for an outer arc of radius R: a margin wide enough for the dots at both ends and along the bottom, whose size grows as seats get fewer.
export function hemicycleBox(dots, R) {
  const pad = Math.max(4, Math.ceil(dotRadius(dots) * R + 1));
  return { x: -R - pad, y: -R - pad, width: 2 * (R + pad), height: R + 2 * pad };
}
