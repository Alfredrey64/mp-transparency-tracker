// Where each seat of a half-circle chamber goes, as in a parliament chart. `n` seats between an inner and outer radius, centred on (cx, cy), returned from
// left to right so that a group given a run of them is drawn as a wedge.
export function lordsSeats(n, { cx = 500, cy = 500, inner = 200, outer = 490 } = {}) {
  if (n <= 0) return { seats: [], size: 0 };
  let rows = 2;
  let gap = outer - inner;
  const capacity = () => Array.from({ length: rows }, (_, i) => Math.floor((Math.PI * (inner + i * gap)) / gap) + 1).reduce((a, b) => a + b, 0);
  while (capacity() < n && rows < 60) {
    rows += 1;
    gap = (outer - inner) / (rows - 1);
  }
  const radii = Array.from({ length: rows }, (_, i) => inner + i * gap);
  const length = radii.reduce((a, b) => a + b, 0);
  // Share the seats out by the length of each row, then give what rounding left over to the outer rows.
  const share = radii.map((r) => Math.floor((n * r) / length));
  for (let left = n - share.reduce((a, b) => a + b, 0), i = rows - 1; left > 0; left -= 1, i = (i - 1 + rows) % rows) share[i] += 1;
  const seats = [];
  radii.forEach((r, i) => {
    for (let k = 0; k < share[i]; k += 1) {
      const a = share[i] === 1 ? Math.PI / 2 : Math.PI - (Math.PI * k) / (share[i] - 1);
      seats.push({ a, x: Math.round((cx + r * Math.cos(a)) * 10) / 10, y: Math.round((cy - r * Math.sin(a)) * 10) / 10 });
    }
  });
  seats.sort((p, q) => q.a - p.a || q.y - p.y);
  return { seats: seats.map(({ x, y }) => ({ x, y })), size: Math.round(gap * 0.4 * 10) / 10 };
}
