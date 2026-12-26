// Simplifies a set of outlines without pulling neighbours apart. Two areas that share a border must share it exactly after simplification too, or a sliver of
// background shows between them and they overlap elsewhere. So the rings are cut into arcs at the points where borders meet, and each arc is simplified the same
// way whichever side it is read from. Pure; used by build-mayor-map.js.

const key = (p) => `${p[0]},${p[1]}`;

// Douglas-Peucker on an open line: both ends are always kept.
function thin(line, eps) {
  if (line.length < 3) return line;
  const keep = new Array(line.length).fill(false);
  keep[0] = keep[line.length - 1] = true;
  const stack = [[0, line.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [x1, y1] = line[a];
    const dx = line[b][0] - x1;
    const dy = line[b][1] - y1;
    const len = Math.hypot(dx, dy);
    let worst = 0;
    let at = -1;
    for (let i = a + 1; i < b; i += 1) {
      const d = len ? Math.abs(dy * (line[i][0] - x1) - dx * (line[i][1] - y1)) / len : Math.hypot(line[i][0] - x1, line[i][1] - y1);
      if (d > worst) { worst = d; at = i; }
    }
    if (worst > eps) { keep[at] = true; stack.push([a, at], [at, b]); }
  }
  return line.filter((_, i) => keep[i]);
}

// An arc read backwards must thin to the same points, so it is always thinned from whichever end sorts first.
function thinArc(arc, eps) {
  const back = [...arc].reverse();
  const flip = back.map(key).join(" ") < arc.map(key).join(" ");
  const out = thin(flip ? back : arc, eps);
  return flip ? out.reverse() : out;
}

// A ring with no junction (an island, or an enclave and the hole it sits in): start it at the same point and go the same way round, then thin it in two halves.
function thinLoop(open, eps) {
  let start = 0;
  for (let i = 1; i < open.length; i += 1) if (key(open[i]) < key(open[start])) start = i;
  let ring = [...open.slice(start), ...open.slice(0, start)];
  const flip = key(ring.at(-1)) < key(ring[1]);
  if (flip) ring = [ring[0], ...ring.slice(1).reverse()];
  let far = 1;
  for (let i = 2; i < ring.length; i += 1) if (Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]) > Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])) far = i;
  const out = [...thin(ring.slice(0, far + 1), eps), ...thin([...ring.slice(far), ring[0]], eps).slice(1, -1)];
  return flip ? [out[0], ...out.slice(1).reverse()] : out;
}

// shapes: [[ring, ...], ...] with closed rings of [x, y]. Returns the same structure, closed rings thinned; a ring that thins to nothing is left out.
export function simplifyShared(shapes, eps) {
  const beside = new Map();
  const note = (a, b) => { const k = key(a); if (!beside.has(k)) beside.set(k, new Set()); beside.get(k).add(key(b)); };
  const opened = shapes.map((rings) => rings.map((ring) => {
    const open = ring.filter((p, i) => i === 0 || key(p) !== key(ring[i - 1]));
    if (open.length > 1 && key(open[0]) === key(open.at(-1))) open.pop();
    open.forEach((p, i) => { const q = open[(i + 1) % open.length]; note(p, q); note(q, p); });
    return open;
  }));
  return opened.map((rings) => rings.flatMap((open) => {
    if (open.length < 3) return [];
    const junctions = open.map((p, i) => (beside.get(key(p)).size > 2 ? i : -1)).filter((i) => i >= 0);
    let out;
    if (!junctions.length) out = thinLoop(open, eps);
    else {
      const from = junctions[0];
      const ring = [...open.slice(from), ...open.slice(0, from), open[from]];
      const cuts = [...junctions.map((i) => i - from), open.length];
      // one junction only: cut the loop at its farthest point as well, so it does not thin to a single point
      if (cuts.length === 2) {
        let far = 1;
        for (let i = 2; i < open.length; i += 1) if (Math.hypot(ring[i][0] - ring[0][0], ring[i][1] - ring[0][1]) > Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])) far = i;
        cuts.splice(1, 0, far);
      }
      out = cuts.slice(0, -1).flatMap((a, i) => thinArc(ring.slice(a, cuts[i + 1] + 1), eps).slice(0, -1));
    }
    return out.length >= 3 ? [[...out, out[0]]] : [];
  }));
}
