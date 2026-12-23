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
  The dotted line is one stream down the middle of the band that divides where ribbons turn off, its dots as big as the number of bills still on it. Every dotted path
  is drawn from the very start of the stream, so that all of them stay in step: where they run together the biggest covers the rest, and they part cleanly.
*/
export function river(counts, { gates, ends, top, thick, floor, flip = false, least = 10 }) {
  const size = (n) => (n > 0 ? Math.max(least, (n / Math.max(1, counts.total)) * thick) : 0);
  const dot = (n) => Math.round((3.5 + 9.5 * Math.sqrt(n / Math.max(1, counts.total))) * (flip ? 0.85 : 1) * 10) / 10;
  const drops = riverDrops(counts);
  const lawSize = size(counts.law);
  let width = lawSize + drops.reduce((sum, d) => sum + size(d.n), 0);
  const whole = width;
  let left = drops.reduce((sum, d) => sum + d.n, counts.law);
  const at = (u, v) => (flip ? `${v.toFixed(1)} ${u.toFixed(1)}` : `${u.toFixed(1)} ${v.toFixed(1)}`);
  // a ribbon leaves the band going along and arrives at its box going across; its edge nearest the band's near edge goes round the far side, so ribbons never cross
  const turn = (start, across, w, end) => {
    const far = end + w / 2, near = end - w / 2, low = across + w, mid = across + w / 2;
    const d = `M${at(start, across)}C${at(start + (far - start) * 0.62, across)} ${at(far, across + (floor - across) * 0.38)} ${at(far, floor)}L${at(near, floor)}C${at(near, low + (floor - low) * 0.38)} ${at(start + (near - start) * 0.62, low)} ${at(start, low)}Z`;
    const line = `M${at(start, mid)}C${at(start + (end - start) * 0.62, mid)} ${at(end, mid + (floor - mid) * 0.38)} ${at(end, floor)}`;
    return { d, line, from: start, mid };
  };
  const run = (from, to, w) => `M${at(from, top)}L${at(to + 0.6, top)}L${at(to + 0.6, top + w)}L${at(from, top + w)}Z`;
  // an S from one height of the stream to another, between two places along it
  const bend = (u1, v1, u2, v2) => `C${at((u1 + u2) / 2, v1)} ${at((u1 + u2) / 2, v2)} ${at(u2, v2)}`;
  const main = [];
  const ribbons = [];
  const trails = [];
  let along = 0;
  // where the stream is: how far along, how far across, and the way it came
  let here = { u: 0, v: top + width / 2 };
  let route = `M${at(here.u, here.v)}`;
  // carries the stream on to a gate, stopping a little short of it so that what turns off there, and what carries on, can ease away
  const stream = (hurdle, gate) => {
    const v = top + width / 2;
    const split = Math.max(here.u, gate - Math.min(72, gate - here.u));
    const eased = Math.min(split, here.u + 110);
    const moved = split > here.u || here.v !== v;
    route += `${here.v === v ? "" : bend(here.u, here.v, eased, v)}L${at(split, v)}`;
    if (left > 0 && moved) trails.push({ key: `stream-${hurdle}`, n: left, size: dot(left), d: route });
    here = { u: split, v };
  };
  [0, 1, 2, 3].forEach((hurdle) => {
    const to = gates[hurdle];
    if (to > along && width > 0) main.push({ key: `run-${hurdle}`, d: run(along, to, width) });
    along = Math.max(along, to);
    const off = drops.filter((d) => d.at === hurdle);
    if (off.length === 0) return;
    stream(hurdle, to);
    const after = width - off.reduce((sum, d) => sum + size(d.n), 0);
    let taken = 0;
    // listed nearest the band's near edge first
    off.forEach((d) => {
      const w = size(d.n);
      const ribbon = { ...d, width: w, ...turn(to, top + after + taken, w, ends[d.key]) };
      ribbons.push(ribbon);
      trails.push({ key: d.key, n: d.n, size: dot(d.n), d: `${route}${bend(here.u, here.v, to, ribbon.mid)}L${ribbon.line.slice(1)}` });
      taken += w;
      left -= d.n;
    });
    width = after;
  });
  if (counts.law > 0) {
    if (gates[4] > along) main.push({ key: "run-law", d: run(along, gates[4], width) });
    stream(4, gates[4]);
    const ribbon = { key: "law", n: counts.law, width: lawSize, ...turn(gates[4], top, lawSize, ends.law) };
    ribbons.push(ribbon);
    trails.push({ key: "law", n: counts.law, size: dot(counts.law), d: `${route}${bend(here.u, here.v, gates[4], ribbon.mid)}L${ribbon.line.slice(1)}` });
  }
  // every ribbon changes colour over the same stretch, from the foot of the band to the boxes, so where it leaves the band it is exactly the band's colour
  const fade = flip ? { x1: top + whole, y1: 0, x2: floor - 18, y2: 0 } : { x1: 0, y1: top + whole, x2: 0, y2: floor - 18 };
  // the biggest dots go on last, on top of any running with them
  trails.sort((a, b) => a.size - b.size);
  return { main, ribbons, trails, size, whole, fade };
}
