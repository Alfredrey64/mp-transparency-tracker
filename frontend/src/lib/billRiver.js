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
  ribbon's box is. top: the near edge of the band. thick: its thickness for every bill. floor: where the boxes begin, across. flip swaps the two for a flow that runs down.
  A ribbon is never thinner than `least`, so that a handful of bills can still be seen; the band is the sum of its ribbons, so they always fit it exactly.
  It is drawn as a tree lying on its side: the band is the trunk and each ribbon a branch. `routes` gives, for each branch, the way from the foot of the trunk down the
  middle of it to its box, which the leaves follow (`stem` is the part still in the trunk); `sprigs` gives places along the outer edges where small shoots grow.
*/
export function river(counts, { gates, ends, top, thick, floor, flip = false, least = 10 }) {
  const size = (n) => (n > 0 ? Math.max(least, (n / Math.max(1, counts.total)) * thick) : 0);
  const drops = riverDrops(counts);
  const lawSize = size(counts.law);
  let width = lawSize + drops.reduce((sum, d) => sum + size(d.n), 0);
  const whole = width;
  const xy = (u, v) => (flip ? [v, u] : [u, v]);
  const at = (u, v) => xy(u, v).map((x) => x.toFixed(1)).join(" ");
  const sprigs = [];
  // a ribbon leaves the band going along and arrives at its box going across; its edge nearest the band's near edge goes round the far side, so ribbons never cross
  const turn = (key, start, across, w, end) => {
    const far = end + w / 2, near = end - w / 2, low = across + w, mid = across + w / 2;
    const outer = [[start, across], [start + (far - start) * 0.62, across], [far, across + (floor - across) * 0.38], [far, floor]];
    const d = `M${at(...outer[0])}C${at(...outer[1])} ${at(...outer[2])} ${at(...outer[3])}L${at(near, floor)}C${at(near, low + (floor - low) * 0.38)} ${at(start + (near - start) * 0.62, low)} ${at(start, low)}Z`;
    const line = `C${at(start + (end - start) * 0.62, mid)} ${at(end, mid + (floor - mid) * 0.38)} ${at(end, floor)}`;
    // two shoots on the outer edge of the branch, each pointing away from it
    [0.4, 0.68].forEach((t, i) => {
      const point = (k) => (1 - t) ** 3 * outer[0][k] + 3 * (1 - t) ** 2 * t * outer[1][k] + 3 * (1 - t) * t ** 2 * outer[2][k] + t ** 3 * outer[3][k];
      const slope = (k) => 3 * (1 - t) ** 2 * (outer[1][k] - outer[0][k]) + 6 * (1 - t) * t * (outer[2][k] - outer[1][k]) + 3 * t ** 2 * (outer[3][k] - outer[2][k]);
      const [x, y] = xy(point(0), point(1));
      const [ox, oy] = xy(slope(1), -slope(0));
      sprigs.push({ id: `${key}-${i}`, key, x, y, angle: (Math.atan2(oy, ox) * 180) / Math.PI });
    });
    return { d, line, mid };
  };
  const run = (from, to, w) => `M${at(from, top)}L${at(to + 0.6, top)}L${at(to + 0.6, top + w)}L${at(from, top + w)}Z`;
  // an S from one height of the trunk to another, between two places along it
  const bend = (u1, v1, u2, v2) => `C${at((u1 + u2) / 2, v1)} ${at((u1 + u2) / 2, v2)} ${at(u2, v2)}`;
  const main = [];
  const ribbons = [];
  const routes = [];
  let along = 0;
  // the middle of the trunk: how far along, how far across, and the way it came
  let here = { u: 0, v: top + width / 2 };
  let stem = `M${at(here.u, here.v)}`;
  // carries the middle on to a gate, stopping a little short of it so that what turns off there, and what carries on, can ease away
  const reach = (gate) => {
    const v = top + width / 2;
    const split = Math.max(here.u, gate - Math.min(72, gate - here.u));
    const eased = Math.min(split, here.u + 110);
    stem += `${here.v === v ? "" : bend(here.u, here.v, eased, v)}L${at(split, v)}`;
    here = { u: split, v };
  };
  const branch = (key, n, ribbon, to) => {
    ribbons.push(ribbon);
    routes.push({ key, n, width: ribbon.width, stem, d: `${stem}${bend(here.u, here.v, to, ribbon.mid)}${ribbon.line}` });
  };
  [0, 1, 2, 3].forEach((hurdle) => {
    const to = gates[hurdle];
    if (to > along && width > 0) main.push({ key: `run-${hurdle}`, d: run(along, to, width) });
    along = Math.max(along, to);
    const off = drops.filter((d) => d.at === hurdle);
    if (off.length === 0) return;
    reach(to);
    const after = width - off.reduce((sum, d) => sum + size(d.n), 0);
    let taken = 0;
    // listed nearest the band's near edge first
    off.forEach((d) => {
      const w = size(d.n);
      branch(d.key, d.n, { ...d, width: w, ...turn(d.key, to, top + after + taken, w, ends[d.key]) }, to);
      taken += w;
    });
    width = after;
  });
  if (counts.law > 0) {
    if (gates[4] > along) main.push({ key: "run-law", d: run(along, gates[4], width) });
    reach(gates[4]);
    branch("law", counts.law, { key: "law", n: counts.law, width: lawSize, ...turn("law", gates[4], top, lawSize, ends.law) }, gates[4]);
  }
  // shoots along the near edge of the trunk, where there is room above it
  // unevenly spaced and sized, as shoots are
  if (!flip) for (let u = 30, i = 0; u < gates[4] - 30; u += [44, 88, 57, 71][i % 4], i += 1) sprigs.push({ id: `trunk-${i}`, key: "trunk", x: u, y: top + 1, angle: [-68, -108, -82, -55, -98][i % 5], scale: [1.25, 0.8, 1, 0.7, 1.1][i % 5] });
  // every ribbon changes colour over the same stretch, from the foot of the band to the boxes, so where it leaves the band it is exactly the band's colour
  const fade = flip ? { x1: top + whole, y1: 0, x2: floor - 18, y2: 0 } : { x1: 0, y1: top + whole, x2: 0, y2: floor - 18 };
  return { main, ribbons, routes, sprigs, size, whole, fade };
}
