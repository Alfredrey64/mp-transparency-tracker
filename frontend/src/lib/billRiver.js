// The shape of the flow on Backbench bills and motions: a band as thick as the number of bills, shedding ribbons at each hurdle, each of which turns into the box that
// counts those bills. Worked out in "along" (the way the flow runs) and "across" numbers, then turned on its side for a phone, so both are one drawing.

// What happened to the bills, as the bands that leave the flow and the hurdle each one falls at. Withdrawn and voted-down bills leave first: the list does not say
// at which stage that happened, so they are not shown as falling at any one hurdle.
export function riverDrops(c) {
  return [
    { key: "gone", at: 0, n: c.withdrawn + c.defeated, label: c.defeated ? "withdrawn or voted down" : "withdrawn" },
    { key: "first", at: 1, n: c.first, label: "only introduced" },
    { key: "second", at: 1, n: c.second, label: "stopped at second reading" },
    { key: "later", at: 2, n: c.later, label: "stopped in the first House" },
    { key: "otherHouse", at: 3, n: c.otherHouse, label: "fell in the other House" },
  ].filter((d) => d.n > 0);
}

// The number still going after each hurdle: introduced, past second reading, reached the other House, law.
export function riverStages(c) {
  return [
    { key: "start", title: "Introduced", n: c.total },
    { key: "second", title: "Past second reading", n: c.later + c.otherHouse + c.law },
    { key: "other", title: "Reached the other House", n: c.otherHouse + c.law },
    { key: "law", title: "Became law", n: c.law },
  ];
}

/*
  gates: how far along the flow runs before [the first ribbon, second reading, the later stages, the other House, becoming law] turn off it. ends: where along each
  ribbon's box is. Each ribbon carries the bend its colour changes over, and a dotted line of its own starts evenly spaced from the others and runs down its middle. top: the near edge of the band. thick: its thickness for every bill. floor: where the boxes begin, across. flip swaps the two for a flow that runs down.
  A ribbon is never thinner than `least`, so that a handful of bills can still be seen; the band is the sum of its ribbons, so they always fit it exactly.
*/
export function river(counts, { gates, ends, top, thick, floor, flip = false, least = 10 }) {
  const size = (n) => (n > 0 ? Math.max(least, (n / Math.max(1, counts.total)) * thick) : 0);
  const drops = riverDrops(counts);
  const lawSize = size(counts.law);
  let width = lawSize + drops.reduce((sum, d) => sum + size(d.n), 0);
  const whole = width;
  const at = (u, v) => (flip ? `${v.toFixed(1)} ${u.toFixed(1)}` : `${u.toFixed(1)} ${v.toFixed(1)}`);
  // a ribbon leaves the band going along and arrives at its box going across; its edge nearest the band's near edge goes round the far side, so ribbons never cross
  const turn = (start, across, w, end) => {
    const far = end + w / 2, near = end - w / 2, low = across + w, mid = across + w / 2;
    const d = `M${at(start, across)}C${at(start + (far - start) * 0.62, across)} ${at(far, across + (floor - across) * 0.38)} ${at(far, floor)}L${at(near, floor)}C${at(near, low + (floor - low) * 0.38)} ${at(start + (near - start) * 0.62, low)} ${at(start, low)}Z`;
    const line = `M${at(start, mid)}C${at(start + (end - start) * 0.62, mid)} ${at(end, mid + (floor - mid) * 0.38)} ${at(end, floor)}`;
    const [u1, u2] = [Math.max(0, start - 30), end];
    const [v1, v2] = [mid, floor * 0.8];
    const bend = flip ? { x1: v1, y1: u1, x2: v2, y2: u2 } : { x1: u1, y1: v1, x2: u2, y2: v2 };
    return { d, line, bend, from: start, mid };
  };
  const run = (from, to, w) => `M${at(from, top)}L${at(to + 0.6, top)}L${at(to + 0.6, top + w)}L${at(from, top + w)}Z`;
  const main = [];
  const ribbons = [];
  let along = 0;
  [0, 1, 2, 3].forEach((hurdle) => {
    const to = gates[hurdle];
    if (to > along && width > 0) main.push({ key: `run-${hurdle}`, d: run(along, to, width), line: `M${at(along, top + width / 2)}L${at(to, top + width / 2)}` });
    along = to;
    const here = drops.filter((d) => d.at === hurdle);
    const after = width - here.reduce((sum, d) => sum + size(d.n), 0);
    let taken = 0;
    // listed nearest the band's near edge first
    here.forEach((d) => {
      const w = size(d.n);
      ribbons.push({ ...d, width: w, ...turn(to, top + after + taken, w, ends[d.key]) });
      taken += w;
    });
    width = after;
  });
  if (counts.law > 0) {
    if (gates[4] > along) main.push({ key: "run-law", d: run(along, gates[4], width), line: `M${at(along, top + width / 2)}L${at(gates[4], top + width / 2)}` });
    ribbons.push({ key: "law", n: counts.law, width: lawSize, ...turn(gates[4], top, lawSize, ends.law) });
  }
  // the dotted lines start evenly spaced across the band, then each eases to the middle of its own ribbon before that ribbon turns off
  const trails = [...ribbons].sort((a, b) => a.mid - b.mid).map((r, i, all) => {
    const start = top + ((i + 0.5) / all.length) * whole;
    const settled = Math.min(gates[1], r.from);
    const d = `M${at(0, start)}C${at(settled * 0.45, start)} ${at(settled * 0.55, r.mid)} ${at(settled, r.mid)}L${r.line.slice(1)}`;
    return { key: r.key, start, d };
  });
  return { main, ribbons, trails, size, whole };
}
