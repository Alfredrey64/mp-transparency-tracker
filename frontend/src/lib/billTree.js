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
    law: { fork: 0.16, at: [0.5, 0.14], label: [0.7, 0.1] },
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

// A curve sampled into points, with the small kinks real wood has; the two ends stay where they are.
function kinked(curve, amount, seed, steps = 18) {
  const sweep = Array.from({ length: steps + 1 }, (_, i) => along(curve, i / steps));
  return sweep.map(([x, y], i) => {
    if (i === 0 || i === steps) return [x, y];
    const [ax, ay] = sweep[i - 1], [bx, by] = sweep[i + 1];
    const d = Math.hypot(bx - ax, by - ay) || 1;
    const t = i / steps;
    const off = amount * Math.sin(Math.PI * t) * (Math.sin(t * 11 + seed * 2.1) * 0.6 + (chance(i, seed) - 0.5));
    return [x - ((by - ay) / d) * off, y + ((bx - ax) / d) * off];
  });
}

// A branch from `a` to `b` that leaves rising and then reaches out, bowed by `bow`.
const reach = (a, b, bow) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
  const nx = (-dy / d) * bow, ny = (dx / d) * bow;
  return [a, [a[0] + dx * 0.3 + nx, a[1] + dy * 0.3 + ny - d * 0.06], [a[0] + dx * 0.66 + nx, a[1] + dy * 0.66 + ny - d * 0.04], b];
};

// Where the clumps of leaves sit inside a head of them, as parts of its half width and half height.
const CLUMPS = [
  [[0, 0]],
  [[-0.4, 0.12], [0.4, -0.16]],
  [[-0.5, 0.2], [0.12, -0.44], [0.5, 0.26]],
  [[-0.56, 0.06], [-0.08, -0.48], [0.54, -0.14], [0.06, 0.4]],
  [[-0.6, 0.18], [-0.4, -0.38], [0.18, -0.52], [0.6, -0.02], [0.1, 0.34]],
  [[-0.62, 0.22], [-0.54, -0.28], [0.02, -0.56], [0.55, -0.3], [0.6, 0.26], [-0.02, 0.18]],
];

export function billTree(counts, width) {
  const narrow = width < 640;
  const height = treeHeight(width);
  const places = PLACES[narrow ? "narrow" : "wide"];
  const total = Math.max(1, counts.total);
  const stout = narrow ? 40 : 70;
  // a bough is as thick as the square root of its bills, as wood is, and never too fine to see
  const thick = (n) => (n > 0 ? Math.max(narrow ? 5 : 8, stout * Math.sqrt(n / total)) : 0);
  // fewer bills, bigger leaves, within reason
  const leaf = (narrow ? Math.min(8.6, width / 42) : 12.5) * Math.min(1.5, Math.max(1, Math.sqrt(160 / total)));
  const space = leaf * 0.92;

  // the trunk, from the ground through each fork in turn, to the crown
  const standing = [["gone", "first"], ["second"], ["later"], ["otherHouse"]];
  let left = counts.total;
  const forks = [];
  const stops = [{ x: 0.5, y: BASE, n: counts.total }];
  standing.forEach((keys, i) => {
    const y = places[keys[0]].fork;
    const x = 0.5 + [0.004, -0.014, 0.012, -0.008][i];
    keys.forEach((key) => { forks[key] = [x * width, places[key].fork * height]; });
    stops.push({ x, y, n: left });
    left -= keys.reduce((sum, key) => sum + billsIn(counts, key), 0);
  });
  const crown = places.law.at;
  stops.push({ x: crown[0], y: crown[1] + 0.035, n: counts.law });
  // each stretch stays as thick as what it carries, narrowing just after the bough below it has left
  const trunk = [];
  let under = thick(counts.total) * 1.18;
  for (let i = 1; i < stops.length; i += 1) {
    // the trunk always reaches its full height: where nothing got through, it is simply thin and bare
    const a = stops[i - 1], b = stops[i];
    const mid = ((a.y - b.y) * height) / 2;
    const wide = Math.max(narrow ? 5 : 8, thick(b.n));
    const points = [[a.x * width, a.y * height], [a.x * width, a.y * height - mid], [b.x * width, b.y * height + mid], [b.x * width, b.y * height]];
    trunk.push({ points, line: kinked(points, narrow ? 1.6 : 3, i), from: under, to: wide });
    under = wide;
  }

  // the gates a bill has to get through, marked on the trunk above the fork where the others left it
  const stages = billStages(counts);
  const gate = (key, y) => ({ ...stages.find((st) => st.key === key), x: 0.5 * width, y: y * height });
  const gates = [
    gate("start", 0.875),
    gate("second", (places.second.fork + places.later.fork) / 2),
    gate("other", (places.later.fork + places.otherHouse.fork) / 2),
    gate("law", 0.265),
  ];

  const boughs = [];
  BOUGHS.forEach((key, order) => {
    const n = billsIn(counts, key);
    if (!(n > 0)) return;
    const place = places[key];
    const cx = place.at[0] * width, cy = place.at[1] * height;
    const big = key === "law" ? 1.32 : 1;
    const radius = Math.max(leaf * 2.3, space * big * Math.sqrt(n / Math.PI) * 1.22);
    const rx = radius * 1.16, ry = radius * 0.9;
    const few = Math.min(6, Math.max(1, Math.round(Math.sqrt(n) / 2.4) + (n > 5 ? 1 : 0)));
    const clumps = CLUMPS[few - 1].map(([dx, dy], c) => {
      const share = Math.floor(n / few) + (c < n % few ? 1 : 0);
      return { x: cx + dx * rx, y: cy + dy * ry, n: share, r: space * big * Math.sqrt(share / Math.PI) * 1.08 };
    });
    let i = 0;
    const leaves = clumps.flatMap((clump, c) => Array.from({ length: clump.n }, (_, j) => {
      const r = Math.sqrt((j + 0.5) / clump.n);
      const turn = j * 2.399963 + order + c;
      const size = leaf * big * (0.86 + 0.3 * chance(i, order + 7));
      const at = {
        x: Math.max(size, Math.min(width - size, clump.x + Math.cos(turn) * r * clump.r * 1.12 + (chance(i, order) - 0.5) * 4)),
        y: Math.max(size, clump.y + Math.sin(turn) * r * clump.r * 0.95 + (chance(i, order + 9) - 0.5) * 4),
        angle: turn + (chance(i, order + 3) - 0.5) * 1.5,
        shade: chance(i, order + 5) < 0.42 ? 1 : 0,
        size,
        out: Math.min(1, Math.hypot((clump.x - cx) / rx, (clump.y - cy) / ry) * 0.6 + r * 0.5),
      };
      i += 1;
      return at;
    }));
    const from = thick(n);
    let way = null;
    if (key !== "law") {
      const [fx, fy] = forks[key];
      const k = narrow ? 0.6 : 1;
      way = [[fx, fy], [fx + (cx - fx) * 0.2, fy - (fy - cy) * 0.42 - 26 * k], [fx + (cx - fx) * 0.58, cy + 22 * k], [cx, cy]];
    }
    // the bough, the branches it forks into towards each clump, and their twigs
    const limbs = [];
    const spine = way ? kinked(way, narrow ? 2.5 : 5, order + 3, 22) : null;
    const tip = way ? Math.max(narrow ? 1.6 : 2.4, from * 0.22) : null;
    if (spine) limbs.push({ line: spine, from, to: tip, kind: "bough" });
    const top = trunk.at(-1);
    clumps.forEach((clump, c) => {
      const t = few === 1 ? 0.72 : 0.42 + (c / (few - 1)) * 0.46;
      // the crown's branches spring from the top of the trunk
      const start = spine ? spine[Math.round(t * (spine.length - 1))] : top.points[3];
      const wide = spine ? Math.max(tip, (from + (tip - from) * t) * 0.72) : Math.max(narrow ? 3 : 4.5, top.to * 0.6);
      const bow = (c % 2 ? 1 : -1) * (narrow ? 5 : 10);
      const curve = reach(start, [clump.x, clump.y], bow);
      const line = kinked(curve, narrow ? 1.4 : 3, order * 7 + c);
      limbs.push({ line, from: wide, to: narrow ? 1 : 1.4, kind: "branch" });
      [0.4, 0.62, 0.8].forEach((u, k) => {
        const root = line[Math.round(u * (line.length - 1))];
        const turn = -Math.PI / 2 + (k - 1) * 1.15 + (chance(c, order + k) - 0.5) * 0.7 + (clump.x > cx ? 0.35 : -0.35);
        const len = clump.r * (0.55 + 0.4 * chance(k, c + order)) + (narrow ? 4 : 8);
        limbs.push({ line: kinked(reach(root, [root[0] + Math.cos(turn) * len, root[1] + Math.sin(turn) * len], 3), 1.2, c + k, 8), from: Math.max(1.4, wide * (0.42 - k * 0.06)), to: 0.7, kind: "twig" });
      });
    });
    boughs.push({
      key, n, order, cx, cy, rx, ry, leaves, way, clumps, limbs, from, to: tip ?? 3,
      label: { x: Math.max(76, Math.min(width - 76, place.label[0] * width)), y: place.label[1] * height },
    });
  });
  // with no bill made law the top of the tree is bare twigs
  const bare = [];
  if (!(counts.law > 0) && trunk.length) {
    const top = trunk.at(-1).points[3];
    [[-1.05, 1], [0.1, 1.25], [1.1, 0.9]].forEach(([lean, size], k) => {
      const len = (narrow ? 24 : 44) * size;
      bare.push({ line: kinked(reach(top, [top[0] + Math.sin(lean) * len, top[1] - Math.cos(lean) * len], 4), 1.8, 40 + k, 10), from: narrow ? 3.5 : 6, to: 0.8, kind: "twig" });
    });
  }
  return { width, height, narrow, leaf, ground: BASE * height, base: thick(counts.total), trunk, boughs, gates, bare };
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
