// Turns the ONS outlines of England's 9 regions and the UK's other 3 nations into the small SVG paths in frontend/src/data/regionMap.json.
// Pure (no network, no files), so the rules can be tested against a few made-up squares. It throws rather than return a map with anything missing.

// ONS code -> the site's key, the ITL1 code and the name. The order here is the order of the map file (the pictures arrive in this order).
const AREAS = {
  E12000001: ["ne", "TLC", "North East"],
  E12000002: ["nw", "TLD", "North West"],
  E12000003: ["yh", "TLE", "Yorkshire and the Humber"],
  E12000004: ["em", "TLF", "East Midlands"],
  E12000005: ["wm", "TLG", "West Midlands"],
  E12000006: ["east", "TLH", "East of England"],
  E12000007: ["london", "TLI", "London"],
  E12000008: ["se", "TLJ", "South East"],
  E12000009: ["sw", "TLK", "South West"],
  W92000004: ["wales", "TLL", "Wales"],
  S92000003: ["scotland", "TLM", "Scotland"],
  N92000002: ["ni", "TLN", "Northern Ireland"],
};
const ENGLAND = "E92000001"; // in the countries layer, and already covered by the nine regions

const SCALE = 78; // map units per degree of latitude
const KM_PER_DEGREE_LAT = 111;
const EPSILON = 0.011; // in degrees of latitude: about 0.9 km
const SMALLEST_ISLAND = 0.02; // square degrees, so Shetland and the Western Isles stay but skerries go
const PAD = 6;

// Douglas-Peucker: drop points that stay within `eps` of the straight line between their neighbours.
function simplify(points, eps) {
  if (points.length < 4) return points;
  const keep = new Array(points.length).fill(false);
  keep[0] = keep[points.length - 1] = true;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let far = -1;
    let farDist = 0;
    const [ax, ay] = points[a];
    const [bx, by] = points[b];
    const dx = bx - ax;
    const dy = by - ay;
    const len = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((points[i][0] - ax) * dy - (points[i][1] - ay) * dx) / len;
      if (d > farDist) { farDist = d; far = i; }
    }
    if (far >= 0 && farDist > eps) { keep[far] = true; stack.push([a, far], [far, b]); }
  }
  return points.filter((_, i) => keep[i]);
}

// A ring starts and ends on the same point, which leaves nothing to measure against, so it is split
// in two at the point farthest from the start and each half is simplified on its own.
export function simplifyRing(ring, eps) {
  const pts = ring.slice(0, -1);
  if (pts.length < 6) return ring;
  let far = 1;
  let farDist = 0;
  pts.forEach((p, i) => {
    const d = Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]);
    if (d > farDist) { farDist = d; far = i; }
  });
  const first = simplify(pts.slice(0, far + 1), eps);
  const second = simplify([...pts.slice(far), pts[0]], eps);
  return [...first, ...second.slice(1)];
}

const ringArea = (ring) => ring.reduce((sum, [x, y], i) => { const [nx, ny] = ring[(i + 1) % ring.length]; return sum + (x * ny - nx * y); }, 0) / 2;
const boxArea = (ring) => {
  const xs = ring.map((p) => p[0]);
  const ys = ring.map((p) => p[1]);
  return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
};

// Project longitude and latitude flat, shrinking longitude by cos(latitude) so shapes look right.
const k = Math.cos((55.5 * Math.PI) / 180);
export const project = ([lon, lat]) => [lon * k, -lat];

// The code is in a column named after the year, such as RGN25CD or CTRY25CD.
const codeOf = (feature) => Object.entries(feature.properties ?? {}).find(([name]) => /^(RGN|CTRY)\d\dCD$/.test(name))?.[1];

/** GeoJSON features from the regions and countries layers, and the year of those layers -> the contents of regionMap.json. */
export function buildRegionMap({ regions, countries, year }) {
  const found = new Map();
  for (const f of [...regions, ...countries]) {
    const code = codeOf(f);
    if (code === ENGLAND) continue;
    if (!AREAS[code]) throw new Error(`Unexpected area ${code}`);
    if (found.has(code)) throw new Error(`${code} came twice`);
    found.set(code, f);
  }
  const missing = Object.keys(AREAS).filter((code) => !found.has(code));
  if (missing.length) throw new Error(`Missing ${missing.map((code) => AREAS[code][2]).join(", ")}`);

  const shapes = Object.entries(AREAS).map(([code, [key, itl, name]]) => {
    const { geometry } = found.get(code);
    const polys = geometry?.type === "MultiPolygon" ? geometry.coordinates : geometry?.type === "Polygon" ? [geometry.coordinates] : [];
    const rings = polys
      .map((p) => p[0].map(project))
      .filter((ring) => boxArea(ring) >= SMALLEST_ISLAND || polys.length === 1)
      .map((ring) => simplifyRing(ring, EPSILON))
      .filter((ring) => ring.length >= 4);
    if (!rings.length) throw new Error(`${name} has no outline`);
    return { key, code: itl, name, rings };
  });

  const all = shapes.flatMap((r) => r.rings.flat());
  const minX = Math.min(...all.map((p) => p[0]));
  const minY = Math.min(...all.map((p) => p[1]));
  const maxX = Math.max(...all.map((p) => p[0]));
  const maxY = Math.max(...all.map((p) => p[1]));
  const to = ([x, y]) => [Number(((x - minX) * SCALE + PAD).toFixed(1)), Number(((y - minY) * SCALE + PAD).toFixed(1))];

  return {
    // Shown on the site under the maps, so it always names the boundaries actually drawn.
    attribution: `Office for National Statistics region and country boundaries, December ${year}, generalised and simplified (Contains OS data © Crown copyright and database right ${year}).`,
    width: Math.ceil((maxX - minX) * SCALE + PAD * 2),
    height: Math.ceil((maxY - minY) * SCALE + PAD * 2),
    kmPerUnit: Number((KM_PER_DEGREE_LAT / SCALE).toFixed(3)),
    // Where the flat map starts, so that other points can be placed on it.
    frame: { minX: Number(minX.toFixed(5)), minY: Number(minY.toFixed(5)) },
    regions: shapes.map((r) => {
      const rings = r.rings.map((ring) => ring.map(to));
      const d = rings.map((ring) => `M${ring.map((p) => p.join(" ")).join("L")}Z`).join("");
      // The middle of the biggest piece, for labels and markers.
      const biggest = rings.slice().sort((a, b) => Math.abs(ringArea(b)) - Math.abs(ringArea(a)))[0];
      const area = ringArea(biggest);
      let cx = 0;
      let cy = 0;
      biggest.forEach(([x, y], i) => {
        const [nx, ny] = biggest[(i + 1) % biggest.length];
        const cross = x * ny - nx * y;
        cx += (x + nx) * cross;
        cy += (y + ny) * cross;
      });
      return { key: r.key, code: r.code, name: r.name, d, cx: Number((cx / (6 * area)).toFixed(1)), cy: Number((cy / (6 * area)).toFixed(1)) };
    }),
  };
}

// A constituency's name as both the site and ONS would write it: small letters, no accents, "and" for "&", letters only.
export { placeKey } from "../../frontend/src/lib/placeKey.js";

/** The centre of each constituency, placed on the same flat map as the outlines: { placeKey(name): [x, y] }. */
export function buildPlaces(map, rows, keyOf) {
  if (rows.length !== 650) throw new Error(`Expected 650 constituencies, got ${rows.length}`);
  const { minX, minY } = map.frame;
  const places = {};
  for (const { name, lat, lon } of rows) {
    if (!name || !Number.isFinite(lat) || !Number.isFinite(lon)) throw new Error(`No centre for ${name}`);
    const [x, y] = project([lon, lat]);
    places[keyOf(name)] = [Number(((x - minX) * SCALE + PAD).toFixed(1)), Number(((y - minY) * SCALE + PAD).toFixed(1))];
  }
  return places;
}
