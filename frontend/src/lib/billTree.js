// The shape of the tree on Backbench bills and motions (components/story/BillTree.jsx). The trunk is every bill brought in. Each bough leaves it at the hurdle where its
// bills stopped, so the higher a branch, the further those bills got, and the crown is the ones that became law. There is one leaf for each bill.

// The number still going after each hurdle: introduced, past second reading, reached the other House, law.
export function billStages(c) {
  return [
    { key: "start", title: "Introduced", n: c.total },
    { key: "second", title: "Past second reading", n: c.later + c.otherHouse + c.law },
    { key: "other", title: "Reached the other House", n: c.otherHouse + c.law },
    { key: "law", title: "Became law", n: c.law },
  ];
}

export const billsIn = (counts, key) => (key === "gone" ? counts.withdrawn + counts.defeated : counts[key]);
// Lowest on the tree first: how far each set of bills got.
export const BOUGHS = ["gone", "first", "second", "later", "otherHouse", "law"];

// A settled number between 0 and 1, so the tree is drawn the same way every time.
export const chance = (i, salt = 0) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233 + 4.1) * 43758.5453;
  return x - Math.floor(x);
};

// A point `t` of the way along a curve of four points.
export function along(p, t) {
  const u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0] + d * p[3][0], a * p[0][1] + b * p[1][1] + c * p[2][1] + d * p[3][1]];
}

// Where everything stands, as parts of the width and height: the fork each bough leaves the trunk at, the middle of its leaves, and where its count is written.
const PLACES = {
  wide: {
    gone: { fork: 0.8, at: [0.77, 0.755], label: [0.91, 0.755] },
    first: { fork: 0.775, at: [0.23, 0.765], label: [0.09, 0.765] },
    second: { fork: 0.66, at: [0.245, 0.45], label: [0.13, 0.13] },
    later: { fork: 0.545, at: [0.755, 0.52], label: [0.89, 0.52] },
    otherHouse: { fork: 0.39, at: [0.715, 0.29], label: [0.875, 0.29] },
    law: { fork: 0.16, at: [0.5, 0.135], label: [0.685, 0.09] },
  },
  narrow: {
    gone: { fork: 0.82, at: [0.8, 0.79], label: [0.8, 0.87] },
    first: { fork: 0.8, at: [0.2, 0.8], label: [0.2, 0.88] },
    second: { fork: 0.67, at: [0.265, 0.45], label: [0.265, 0.7] },
    later: { fork: 0.55, at: [0.78, 0.55], label: [0.78, 0.635] },
    otherHouse: { fork: 0.4, at: [0.76, 0.29], label: [0.76, 0.375] },
    law: { fork: 0.17, at: [0.5, 0.13], label: [0.73, 0.085] },
  },
};
const BASE = 0.945;

export const treeHeight = (width) => (width < 640 ? Math.round(Math.max(360, Math.min(520, width * 1.14))) : Math.round(Math.max(500, Math.min(600, width * 0.64))));

export function billTree(counts, width) {
  const narrow = width < 640;
  const height = treeHeight(width);
  const places = PLACES[narrow ? "narrow" : "wide"];
  const total = Math.max(1, counts.total);
  const stout = narrow ? 40 : 72;
  // a bough is as thick as the square root of its bills, as wood is, and never too fine to see
  const thick = (n) => (n > 0 ? Math.max(narrow ? 3.5 : 5, stout * Math.sqrt(n / total)) : 0);
  // fewer bills, bigger leaves, within reason
  const leaf = (narrow ? Math.min(8.6, width / 42) : 13) * Math.min(1.5, Math.max(1, Math.sqrt(160 / total)));
  const space = leaf * 0.92;

  // the trunk, from the ground through each fork in turn, to the crown
  const standing = [["gone", "first"], ["second"], ["later"], ["otherHouse"]];
  let left = counts.total;
  const forks = [];
  const stops = [{ x: 0.5, y: BASE, n: counts.total }];
  standing.forEach((keys, i) => {
    const y = places[keys[0]].fork;
    const x = 0.5 + [0, -0.012, 0.01, -0.006][i];
    keys.forEach((key) => { forks[key] = [x * width, places[key].fork * height]; });
    stops.push({ x, y, n: left });
    left -= keys.reduce((sum, key) => sum + billsIn(counts, key), 0);
  });
  const crown = places.law.at;
  stops.push({ x: crown[0], y: crown[1] + 0.035, n: counts.law });
  // each stretch stays as thick as what it carries, narrowing just after the bough below it has left
  const trunk = [];
  let under = thick(counts.total) * 1.2;
  for (let i = 1; i < stops.length; i += 1) {
    const a = stops[i - 1], b = stops[i];
    if (b.n <= 0) break;
    const mid = ((a.y - b.y) * height) / 2;
    const wide = Math.max(narrow ? 3.5 : 5, thick(b.n));
    trunk.push({ points: [[a.x * width, a.y * height], [a.x * width, a.y * height - mid], [b.x * width, b.y * height + mid], [b.x * width, b.y * height]], from: under, to: wide });
    under = wide;
  }

  const boughs = [];
  BOUGHS.forEach((key, order) => {
    const n = billsIn(counts, key);
    if (!(n > 0)) return;
    const place = places[key];
    const cx = place.at[0] * width, cy = place.at[1] * height;
    const radius = Math.max(leaf * 1.9, space * Math.sqrt(n / Math.PI) * (key === "law" ? 1.4 : 1));
    const rx = radius * 1.12, ry = radius * 0.9;
    const leaves = Array.from({ length: n }, (_, i) => {
      const r = Math.sqrt((i + 0.5) / n);
      const turn = i * 2.399963 + order;
      return {
        x: cx + Math.cos(turn) * r * rx + (chance(i, order) - 0.5) * 3,
        y: cy + Math.sin(turn) * r * ry + (chance(i, order + 9) - 0.5) * 3,
        angle: turn + (chance(i, order + 3) - 0.5) * 1.5,
        shade: chance(i, order + 5) < 0.42 ? 1 : 0,
        size: leaf * (key === "law" ? 1.3 : 1) * (0.86 + 0.3 * chance(i, order + 7)),
        out: r,
      };
    });
    let way;
    if (key === "law") way = null;
    else {
      const [fx, fy] = forks[key];
      const k = narrow ? 0.6 : 1;
      way = [[fx, fy], [fx, fy - (fy - cy) * 0.45 - 30 * k], [fx + (cx - fx) * 0.5, cy + 24 * k], [cx, cy]];
    }
    boughs.push({
      key, n, order, cx, cy, rx, ry, leaves, way,
      from: thick(n), to: Math.max(narrow ? 2 : 3, thick(n) * 0.3),
      label: { x: Math.max(68, Math.min(width - 68, place.label[0] * width)), y: place.label[1] * height },
    });
  });
  return { width, height, narrow, leaf, ground: BASE * height, base: thick(counts.total), trunk, boughs };
}

// The way a set of bills came: up the trunk as far as their fork, then along their bough. A list of curves, from the ground.
export function routeTo(tree, key) {
  const bough = tree.boughs.find((b) => b.key === key);
  if (!bough) return [];
  if (!bough.way) return tree.trunk.map((s) => s.points);
  const [, fy] = bough.way[0];
  // every whole stretch of trunk below the fork, then as much of the next as reaches it
  const below = [];
  for (const { points } of tree.trunk) {
    if (points[3][1] >= fy - 1) { below.push(points); continue; }
    if (points[0][1] > fy + 1) below.push(upTo(points, (points[0][1] - fy) / (points[0][1] - points[3][1])));
    break;
  }
  return [...below, bough.way];
}

// The first `t` of a curve, as a curve of its own.
function upTo(p, t) {
  const mix = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const ab = mix(p[0], p[1]), bc = mix(p[1], p[2]), cd = mix(p[2], p[3]);
  const abc = mix(ab, bc), bcd = mix(bc, cd);
  return [p[0], ab, abc, mix(abc, bcd)];
}

// Which bough, if any, is under a point.
export function boughAt(tree, x, y) {
  let best = null, near = 1.25;
  for (const b of tree.boughs) {
    const d = Math.hypot((x - b.cx) / (b.rx + 6), (y - b.cy) / (b.ry + 6));
    if (d < near) { near = d; best = b.key; }
  }
  return best;
}
