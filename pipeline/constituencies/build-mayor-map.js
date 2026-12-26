// Builds frontend/src/data/mayorMap.json: England's council areas as small SVG paths, with Scotland, Wales and Northern Ireland behind them, for the map of mayors on
// "Mayors and regional authorities". The page colours the councils that make up each mayor's area (from representatives.json), so a new mayor needs no new outlines.
// Run it by hand when council boundaries change: `node pipeline/constituencies/build-mayor-map.js`.
//
// Boundaries: Office for National Statistics, "Local Authority Districts (May 2025)" and "Countries (UK)", generalised (BUC). Contains OS data © Crown copyright and
// database right, licensed under the Open Government Licence v3.0.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRetry } from "../shared/httpFetch.js";
import { project, simplifyRing } from "./regionMap.js";

const SERVICES = "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "src", "data", "mayorMap.json");
const query = (layer, fields) => `${SERVICES}/${layer}/FeatureServer/0/query?where=1%3D1&outFields=${fields}&outSR=4326&f=geojson&maxAllowableOffset=0.004&geometryPrecision=4&resultRecordCount=2000`;

async function features(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(body.error.message);
  if (!body.features?.length) throw new Error("no outlines in the answer");
  return body.features;
}

const SCALE = 120;
const PAD = 6;
const boxArea = (ring) => { const xs = ring.map((p) => p[0]); const ys = ring.map((p) => p[1]); return (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys)); };

// the rings of one outline, projected and simplified; skerries are dropped but every area keeps at least its largest piece
function rings({ geometry }, smallest, eps) {
  const polys = geometry?.type === "MultiPolygon" ? geometry.coordinates : geometry?.type === "Polygon" ? [geometry.coordinates] : [];
  const all = polys.map((p) => p[0].map(project)).sort((a, b) => boxArea(b) - boxArea(a));
  return all.filter((ring, i) => i === 0 || boxArea(ring) >= smallest).map((ring) => simplifyRing(ring, eps)).filter((ring) => ring.length >= 4);
}

const [districts, countries] = await Promise.all([
  features(query("LAD_MAY_2025_UK_BUC", "LAD25CD,LAD25NM")),
  features(query("Countries_December_2025_Boundaries_UK_BUC", "CTRY25CD,CTRY25NM")),
]);
const england = districts.filter((f) => f.properties.LAD25CD.startsWith("E"));
if (england.length < 290) throw new Error(`Only ${england.length} English districts, so ${OUT} was left alone`);
const others = countries.filter((f) => f.properties.CTRY25CD !== "E92000001");
if (others.length !== 3) throw new Error(`Expected Scotland, Wales and Northern Ireland, got ${others.length}`);

const shapes = england.map((f) => ({ code: f.properties.LAD25CD, name: f.properties.LAD25NM, rings: rings(f, 0.002, 0.007) }));
const behind = others.map((f) => ({ name: f.properties.CTRY25NM, rings: rings(f, 0.03, 0.014) }));
const all = [...shapes, ...behind].flatMap((s) => s.rings.flat());
const minX = Math.min(...all.map((p) => p[0]));
const minY = Math.min(...all.map((p) => p[1]));
const width = Math.ceil((Math.max(...all.map((p) => p[0])) - minX) * SCALE + PAD * 2);
const height = Math.ceil((Math.max(...all.map((p) => p[1])) - minY) * SCALE + PAD * 2);
const at = (v) => Math.round(v * 10) / 10;
const d = (list) => list.map((ring) => `M${ring.map(([x, y]) => `${at((x - minX) * SCALE + PAD)} ${at((y - minY) * SCALE + PAD)}`).join("L")}Z`).join("");

const out = {
  attribution: "Office for National Statistics boundaries: local authority districts, May 2025, and countries, December 2025, generalised and simplified (Contains OS data © Crown copyright and database right 2025).",
  width,
  height,
  districts: shapes.map((s) => [s.code, s.name, d(s.rings)]).sort((a, b) => a[0].localeCompare(b[0])),
  behind: behind.map((s) => [s.name, d(s.rings)]),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`Saved ${out.districts.length} council areas, ${width}x${height}, ${(JSON.stringify(out).length / 1024).toFixed(1)} KB`);
