// The shape of the flow on Backbench bills and motions: a band as thick as the number of bills, narrowing at each hurdle as the bills that stopped there peel away.
// Worked out in "along" (the way the flow runs) and "across" numbers, then turned on its side for a phone, so both are one drawing.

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

const curve = (a, b) => {
  const mid = (a[0] + b[0]) / 2;
  return [[mid, a[1]], [mid, b[1]], b];
};

// Turns points in (along, across) into an SVG path. `flip` swaps the two for a flow that runs downwards.
const draw = (parts, flip) => parts.map(([cmd, ...pts]) => cmd + pts.map(([u, v]) => (flip ? `${v} ${u}` : `${u} ${v}`)).join(" ")).join("") + "Z";

/*
  length: how far the flow runs. top: where the band's near edge sits across. thick: the band's thickness for every bill. floor: where peeled bands finish across.
  Returns the gates (where each hurdle stands), the surviving band's pieces and each peeled band with the middle line bills travel along.
*/
export function river(counts, { length, top, thick, floor, pad = 0, flip = false, lead = -40, tail = 0 }) {
  const stages = riverStages(counts);
  const size = (n) => (n > 0 ? Math.max(2.5, (n / Math.max(1, counts.total)) * thick) : 0);
  const run = length - 2 * pad - tail;
  const gates = [pad, pad + run * 0.25, pad + run * 0.58, pad + run];
  const drops = riverDrops(counts);
  const main = [];
  const peeled = [];
  let along = 0;
  let width = size(counts.total);
  let left = counts.total;
  [0, 1, 2, 3].forEach((hurdle) => {
    const here = drops.filter((d) => d.at === hurdle);
    // the band runs level up to this hurdle
    const at = hurdle === 0 ? gates[0] : gates[hurdle] + lead;
    main.push({ key: `run-${hurdle}`, stage: Math.max(0, hurdle - 1), from: along, to: at, width, d: draw([["M", [along, top]], ["L", [at, top]], ["L", [at, top + width]], ["L", [along, top + width]]], flip) });
    along = at;
    if (!here.length) return;
    // then the ones that stopped here leave from the far edge, the last of them from the outermost part
    let taken = 0;
    const out = here.reduce((n, d) => n + d.n, 0);
    const after = size(left - out);
    here.forEach((d, i) => {
      const w = size(d.n);
      const from = top + after + taken;
      taken += w;
      const reach = Math.min(run * 0.17, length - along - 4);
      const end = along + reach - i * Math.min(26, reach / 6);
      const a = [along, from];
      const b = [end, floor];
      const c = [end - w * 0.9, floor];
      const e = [along, from + w];
      const near = curve(a, b);
      const far = curve(e, c);
      peeled.push({
        ...d, width: w,
        d: draw([["M", a], ["C", ...near], ["L", c], ["C", far[1], far[0], e]], flip),
        line: draw([["M", [along, from + w / 2]], ["C", ...curve([along, from + w / 2], [end - w * 0.45, floor])]], flip).slice(0, -1),
        end: flip ? { x: floor, y: end - w * 0.45 } : { x: end - w * 0.45, y: floor },
      });
    });
    width = after;
    left -= out;
  });
  if (gates[3] > along) main.push({ key: "run-end", stage: 3, from: along, to: gates[3], width, d: draw([["M", [along, top]], ["L", [gates[3], top]], ["L", [gates[3], top + width]], ["L", [along, top + width]]], flip) });
  return { stages, gates, main: main.filter((m) => m.to > m.from && m.width > 0), peeled, lane: { top, thick: size(counts.total), end: width } };
}
