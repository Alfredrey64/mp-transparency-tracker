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
