// Which council areas make up each regional mayor's patch, for the map on "Mayors and regional authorities". Pure, so it can be tested.
// `councilAuthority` (ONS) says which combined authority each council is in by the authority's short name; London's boroughs are the ones with codes E09.

export const shortAuthority = (name) => String(name).replace(/\s+(Mayoral\s+)?(Combined County |Combined |Strategic )?Authority$/i, "");

// mayors: from representatives.json. districts: [code, name, path] from mayorMap.json.
export function mayorAreas(mayors, councilAuthority, districts) {
  const areas = [];
  const unmapped = [];
  for (const m of mayors) {
    const short = shortAuthority(m.authority);
    const mine = districts.filter(([code]) => (short === "Greater London" ? code.startsWith("E09") : councilAuthority[code] === short));
    if (!mine.length) { unmapped.push(m); continue; }
    areas.push({
      ...m,
      key: short,
      area: short === "Greater London" ? "London" : short,
      councils: mine.map(([, name]) => name).sort((a, b) => a.localeCompare(b)),
      d: mine.map(([, , d]) => d).join(""),
      box: boundsOf(mine.map(([, , d]) => d).join("")),
    });
  }
  areas.sort((a, b) => a.area.localeCompare(b.area));
  return { areas, unmapped };
}

// [left, top, right, bottom] of a path made only of M, L and Z
export function boundsOf(d) {
  const n = d.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? [];
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
    y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
  }
  return [x0, y0, x1, y1];
}

// The view that shows one area with room round it, the same shape as the whole map so the picture never changes size. Never closer than a fifth of the map.
export function viewFor(box, width, height) {
  if (!box) return [0, 0, width, height];
  const [x0, y0, x1, y1] = box;
  const w = Math.max((x1 - x0) * 1.9, ((y1 - y0) * 1.9 * width) / height, width / 5);
  const h = (w * height) / width;
  return [(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h / 2, w, h];
}

export const partyOf = (party) => (/^labour/i.test(party) ? "Labour" : /^independent/i.test(party) ? "Independent" : party);

// The outer edge of several outlines taken together: a side that two of them share is inside the area, so it is dropped and only the rim is drawn.
// The outlines must share their borders exactly, which pipeline/constituencies/mapTopology.js sees to.
export function edgeOf(paths) {
  const sides = new Map();
  for (const ring of paths.join("").split("M").filter(Boolean)) {
    const points = ring.replace("Z", "").split("L").map((p) => p.trim());
    for (let i = 0; i < points.length; i += 1) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      if (a === b) continue;
      const id = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (sides.has(id)) sides.delete(id);
      else sides.set(id, [a, b]);
    }
  }
  const from = new Map();
  for (const [id, [a, b]] of sides) for (const [p, q] of [[a, b], [b, a]]) { if (!from.has(p)) from.set(p, []); from.get(p).push([q, id]); }
  let out = "";
  for (const [id, [a, b]] of sides) {
    if (!sides.has(id)) continue;
    sides.delete(id);
    const line = [a, b];
    let next;
    while (line.at(-1) !== a && (next = from.get(line.at(-1)).find(([, other]) => sides.has(other)))) { sides.delete(next[1]); line.push(next[0]); }
    out += line.at(-1) === a ? `M${line.slice(0, -1).join("L")}Z` : `M${line.join("L")}`;
  }
  return out;
}

// River mouths a hair's width across look like stray lines inside an area once it is outlined, so they are closed over: where an outline comes back to within
// `mouth` of itself after wandering off, and what it walked round is a thin piece of water (not a neck of land), the wandering is cut out.
export function closeInlets(d, mouth = 2.5, width = 1.6) {
  const area = (p) => p.reduce((sum, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return sum + x * b - a * y; }, 0) / 2;
  return d.split("M").filter(Boolean).map((ring) => {
    let points = ring.replace("Z", "").split("L").map((s) => s.trim().split(" ").map(Number));
    const way = Math.sign(area(points));
    for (let i = 0; i < points.length && points.length > 4; i += 1) {
      let along = 0;
      let cut = 0;
      for (let step = 1; step < Math.min(points.length - 2, 200); step += 1) {
        const at = points[(i + step) % points.length];
        const before = points[(i + step - 1) % points.length];
        along += Math.hypot(at[0] - before[0], at[1] - before[1]);
        const gap = Math.hypot(at[0] - points[i][0], at[1] - points[i][1]);
        if (step < 2 || gap > mouth || along < 3 * gap) continue;
        const walked = Array.from({ length: step + 1 }, (_, k) => points[(i + k) % points.length]);
        const inside = area(walked);
        // the other way round from the outline itself means water; an average width under `width` means a slit
        if (Math.sign(inside) !== way && (2 * Math.abs(inside)) / (along + gap) < width) cut = step;
      }
      if (cut) {
        const drop = new Set(Array.from({ length: cut - 1 }, (_, k) => (i + k + 1) % points.length));
        points = points.filter((_, k) => !drop.has(k));
      }
    }
    return `M${points.map((p) => p.join(" ")).join("L")}Z`;
  }).join("");
}
