// What the opening picture on the Shares and investments page is drawn from (components/story/HoldingsStage.jsx): the figures, worked out from the registers' rows, and where
// each dot goes in each of the three arrangements. Pure, so both can be tested.

import { partyHue } from "./areaReps";

// ---------- the figures ----------

// Every member with a current holding, with how many they declare. Sorted by party (so that one party's dots sit together), then by the longest list.
export function declaringMembers({ rows, people }) {
  const count = new Map();
  for (const r of rows) if (!r.ended) count.set(r.p, (count.get(r.p) ?? 0) + 1);
  return [...count]
    .map(([p, n]) => ({ key: p, person: people[p], count: n }))
    .sort((a, b) => String(a.person.party).localeCompare(String(b.person.party)) || b.count - a.count || a.person.name.localeCompare(b.person.name));
}

// Labour and Labour (Co-op) members sit as one party. Parties with fewer than `small` declaring members are drawn together.
export function partyGroups(members, small = 8) {
  const groups = new Map();
  for (const m of members) {
    const name = /^labour/i.test(m.person.party ?? "") ? "Labour" : m.person.party ?? "No party";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(m);
  }
  const big = [], rest = [];
  for (const [name, list] of groups) (list.length >= small ? big : rest).push({ name, colour: partyHue(name), members: list });
  big.sort((a, b) => b.members.length - a.members.length);
  const others = rest.flatMap((g) => g.members);
  if (others.length) big.push({ name: "Other parties", colour: "#8a94a6", members: others });
  return big;
}

// How much of the two registers the longest lists make up: the top tenth of declaring members, and their share of all the current entries.
export function concentration(members) {
  const counts = members.map((m) => m.count).sort((a, b) => b - a);
  const top = Math.ceil(counts.length / 10);
  const all = counts.reduce((a, b) => a + b, 0);
  return { top, share: all ? Math.round((counts.slice(0, top).reduce((a, b) => a + b, 0) / all) * 100) : 0 };
}

// The newest entries on each House's register, `each` from each (the peers' register changes far more often, and would otherwise fill the list), newest first and at most one
// for each member. `on` is the day the entry was made or last changed.
export function latestEntries({ rows, people }, each = 2) {
  const seen = new Set();
  const room = { C: each, L: each };
  const out = [];
  // ISO dates compare correctly as plain text, which is far quicker than localeCompare over a couple of thousand entries
  const dated = rows.filter((r) => !r.ended && r.on).sort((a, b) => (a.on !== b.on ? (a.on < b.on ? 1 : -1) : people[a.p].name.localeCompare(people[b.p].name) || a.company.localeCompare(b.company)));
  for (const r of dated) {
    const { house } = people[r.p];
    if (!room[house] || seen.has(r.p) || /\[redacted\]/i.test(r.company)) continue;
    seen.add(r.p);
    room[house] -= 1;
    out.push({ person: people[r.p], company: r.company, on: r.on });
  }
  return out;
}

// ---------- where the dots go ----------

// `total` seats in a half ring, ordered left to right so that the first so many fill a wedge. Returns { seats: [[x, y]], r }.
export function hemicycle(total, { cx, cy, outer, inner }) {
  if (total <= 0) return { seats: [], r: 0 };
  let rows = 1;
  let gap = 0;
  let room;
  do {
    rows += 1;
    gap = (outer - inner) / (rows - 1);
    room = Array.from({ length: rows }, (_, i) => Math.floor((Math.PI * (inner + i * gap)) / gap) + 1);
  } while (room.reduce((a, b) => a + b, 0) < total);
  // each row takes its share of the seats, so every row runs the whole half circle
  const space = room.reduce((a, b) => a + b, 0);
  const take = room.map((c) => Math.floor((c * total) / space));
  for (let i = rows - 1, left = total - take.reduce((a, b) => a + b, 0); left > 0; i = i === 0 ? rows - 1 : i - 1) {
    if (take[i] < room[i]) { take[i] += 1; left -= 1; }
  }
  const seats = [];
  take.forEach((count, i) => {
    const radius = inner + i * gap;
    for (let k = 0; k < count; k++) {
      const angle = count === 1 ? Math.PI / 2 : Math.PI - (Math.PI * k) / (count - 1);
      seats.push({ angle, radius, at: [cx + radius * Math.cos(angle), cy - radius * Math.sin(angle)] });
    }
  });
  seats.sort((a, b) => b.angle - a.angle || a.radius - b.radius);
  return { seats: seats.map((s) => s.at), r: gap * 0.46 };
}

// `n` dots packed into a round cluster about (0, 0), `gap` apart (a sunflower spiral).
export function cluster(n, gap) {
  return Array.from({ length: n }, (_, i) => {
    const radius = gap * 0.6 * Math.sqrt(i + 0.5);
    const angle = i * 2.399963229728653;
    return [radius * Math.cos(angle), radius * Math.sin(angle)];
  });
}
export const clusterRadius = (n, gap) => gap * 0.6 * Math.sqrt(n) + gap * 0.4;

// Circles of the given radii packed round the middle of a w by h box without touching, biggest first. Returns [x, y] for each, in the order given.
export function pack(radii, w, h, space = 1) {
  const cell = Math.max(...radii, 1) * 2 + space;
  const grid = new Map();
  const clear = (x, y, r) => {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    for (let i = gx - 1; i <= gx + 1; i++) {
      for (let j = gy - 1; j <= gy + 1; j++) {
        for (const c of grid.get(`${i},${j}`) ?? []) if ((c.x - x) ** 2 + (c.y - y) ** 2 < (c.r + r + space) ** 2) return false;
      }
    }
    return true;
  };
  const stretch = w / h; // the spiral is as wide, for its height, as the box
  const out = new Array(radii.length);
  const order = radii.map((r, i) => i).sort((a, b) => radii[b] - radii[a] || a - b);
  let start = 0;
  let last = Infinity;
  for (const i of order) {
    const r = radii[i];
    // circles no smaller than the last one cannot fit anywhere that one was already refused, so the search carries on from there
    let t = r === last ? start : 0;
    let x, y;
    for (;; t += Math.min(0.5, 3 / (1 + t))) {
      x = w / 2 + t * stretch * Math.cos(t);
      y = h / 2 + t * Math.sin(t);
      if (clear(x, y, r)) break;
    }
    start = t;
    last = r;
    const key = `${Math.floor(x / cell)},${Math.floor(y / cell)}`;
    grid.set(key, [...(grid.get(key) ?? []), { x, y, r }]);
    out[i] = [x, y];
  }
  return out;
}

// The size of the picture, wide or narrow. The canvas keeps this shape whichever arrangement is showing, so nothing below it moves.
export const sizeFor = (narrow) => (narrow ? { w: 400, h: 510 } : { w: 1000, h: 372 });

// The two half rings: side by side when there is room, one above the other when there is not.
export function chambers(narrow) {
  return narrow
    ? [{ house: "C", cx: 200, cy: 210, outer: 188, inner: 88 }, { house: "L", cx: 200, cy: 464, outer: 188, inner: 88 }]
    : [{ house: "C", cx: 252, cy: 296, outer: 232, inner: 108 }, { house: "L", cx: 748, cy: 296, outer: 232, inner: 108 }];
}

// Each arrangement is a list of { x, y, r, show, colour }, always in the same order: the declaring members first (in the order given), then the members with nothing declared, who
// are only drawn in the first arrangement. They are worked out one at a time, so the page only pays for the one on screen.
const hidden = (dot) => ({ ...dot, show: 0 });

// the two half rings, one dot for every member of each House
export function arrangeWho({ members, totals, narrow, colours }) {
  const rings = chambers(narrow).map((c) => ({ ...c, ...hemicycle(totals[c.house], c) }));
  const used = { C: 0, L: 0 };
  const who = members.map((m) => {
    const ring = rings.find((r) => r.house === m.person.house);
    const [x, y] = ring.seats[used[m.person.house]++] ?? [ring.cx, ring.cy];
    return { x, y, r: ring.r, show: 1, colour: colours[m.person.house] };
  });
  for (const ring of rings) for (const [x, y] of ring.seats.slice(used[ring.house])) who.push({ x, y, r: ring.r, show: 1, colour: colours.quiet });
  return { dots: who, rings };
}

// parties: one round cluster each, set out in rows, with a label under each. `who` is the first arrangement's dots.
export function arrangeParty({ members, who, narrow }) {
  const { w, h } = sizeFor(narrow);
  const groups = partyGroups(members);
  const gap = narrow ? 9.6 : 12;
  const columns = narrow ? 2 : Math.min(4, groups.length);
  const rows = Math.ceil(groups.length / columns);
  const radius = groups.map((g) => clusterRadius(g.members.length, gap));
  const rowHeight = Array.from({ length: rows }, (_, i) => 2 * Math.max(...radius.slice(i * columns, (i + 1) * columns)) + 34);
  const spareHeight = Math.max(0, (h - rowHeight.reduce((a, b) => a + b, 0)) / (rows + 1));
  const labels = [];
  const byKey = new Map();
  let top = spareHeight;
  for (let row = 0; row < rows; row++) {
    const inRow = groups.slice(row * columns, (row + 1) * columns);
    inRow.forEach((g, k) => {
      const cx = (w / inRow.length) * (k + 0.5);
      const cy = top + (rowHeight[row] - 34) / 2;
      cluster(g.members.length, gap).forEach(([dx, dy], i) => byKey.set(g.members[i].key, { x: cx + dx, y: cy + dy, r: gap * 0.46, show: 1, colour: g.colour }));
      labels.push({ name: g.name, count: g.members.length, x: cx, y: top + rowHeight[row] - 26, colour: g.colour });
    });
    top += rowHeight[row] + spareHeight;
  }
  return { dots: [...members.map((m) => byKey.get(m.key)), ...who.slice(members.length).map(hidden)], labels };
}

// how many each: a circle for each member, its area in step with the number of entries
export function arrangeCount({ members, who, narrow, colours }) {
  const { w, h } = sizeFor(narrow);
  const unit = narrow ? 3.3 : 4.3;
  const radii = members.map((m) => unit * Math.sqrt(m.count));
  const places = pack(radii, w, h - 16, narrow ? 0.8 : 1.2);
  // squeeze or spread the packing to sit inside the box
  const extent = places.reduce((e, [x, y], i) => ({ x: Math.max(e.x, Math.abs(x - w / 2) + radii[i]), y: Math.max(e.y, Math.abs(y - (h - 16) / 2) + radii[i]) }), { x: 1, y: 1 });
  const fit = Math.min(1.25, (w / 2 - 4) / extent.x, (h / 2 - 8) / extent.y);
  return {
    dots: [
      ...members.map((m, i) => ({ x: w / 2 + (places[i][0] - w / 2) * fit, y: h / 2 + (places[i][1] - (h - 16) / 2) * fit, r: radii[i] * fit, show: 1, colour: colours[m.person.house] })),
      ...who.slice(members.length).map(hidden),
    ],
  };
}

// all three at once
export function arrange({ members, totals, narrow, colours }) {
  const { w, h } = sizeFor(narrow);
  const first = arrangeWho({ members, totals, narrow, colours });
  const party = arrangeParty({ members, who: first.dots, narrow });
  const count = arrangeCount({ members, who: first.dots, narrow, colours });
  return { w, h, who: first.dots, party: party.dots, count: count.dots, labels: party.labels, rings: first.rings, dots: first.dots.length };
}
