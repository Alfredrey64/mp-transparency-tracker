// Builds frontend/src/data/mayorMap.json: England's council areas as small SVG paths, with Scotland, Wales and Northern Ireland behind them, for the map of mayors on
// "Mayors and regional authorities". The page colours the councils that make up each mayor's area (from representatives.json), so a new mayor needs no new outlines.
// Run it by hand when council boundaries change: `node pipeline/constituencies/build-mayor-map.js`.
//
// Boundaries: Office for National Statistics, "Local Authority Districts (May 2025)" and "Countries (UK)", generalised (BUC). Contains OS data © Crown copyright and
// database right, licensed under the Open Government Licence v3.0.
//
// The council layer covers the whole United Kingdom, so Scotland, Wales and Northern Ireland are cut from it too: every border on the map then comes from one
// set of lines, and neighbours meet exactly.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRetry } from "../shared/httpFetch.js";
import { project } from "./regionMap.js";
import { simplifyShared } from "./mapTopology.js";
import { edgeOf } from "../../frontend/src/lib/mayorAreas.js";

const SERVICES = "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "src", "data", "mayorMap.json");
const query = (layer, fields) => `${SERVICES}/${layer}/FeatureServer/0/query?where=1%3D1&outFields=${fields}&outSR=4326&f=geojson&geometryPrecision=4&resultRecordCount=2000`;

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

// every ring of one outline, holes included (an area that surrounds another has one), projected. Skerries are dropped but every area keeps its largest piece.
function rings({ geometry }, smallest) {
  const polys = geometry?.type === "MultiPolygon" ? geometry.coordinates : geometry?.type === "Polygon" ? [geometry.coordinates] : [];
  const outer = polys.map((p) => p.map((ring) => ring.map(project))).sort((a, b) => boxArea(b[0]) - boxArea(a[0]));
  return outer.filter((poly, i) => i === 0 || boxArea(poly[0]) >= smallest).flatMap((poly) => poly.filter((ring, i) => i === 0 || boxArea(ring) >= smallest));
}

const districts = await features(query("LAD_MAY_2025_UK_BUC", "LAD25CD,LAD25NM"));
const england = districts.filter((f) => f.properties.LAD25CD.startsWith("E"));
if (england.length < 290) throw new Error(`Only ${england.length} English districts, so ${OUT} was left alone`);
const NATIONS = { N: "Northern Ireland", S: "Scotland", W: "Wales" };
const rest = districts.filter((f) => NATIONS[f.properties.LAD25CD[0]]);
if (new Set(rest.map((f) => f.properties.LAD25CD[0])).size !== 3) throw new Error(`Scotland, Wales or Northern Ireland is missing, so ${OUT} was left alone`);

const everywhere = [...england, ...rest];
const simple = simplifyShared(everywhere.map((f) => rings(f, f.properties.LAD25CD.startsWith("E") ? 0.002 : 0.02)), 0.007);
const shapes = england.map((f, i) => ({ code: f.properties.LAD25CD, name: f.properties.LAD25NM, rings: simple[i] }));
const behind = Object.entries(NATIONS).map(([letter, name]) => ({ name, rings: rest.flatMap((f, i) => (f.properties.LAD25CD[0] === letter ? simple[england.length + i] : [])) }));
const all = [...shapes, ...behind].flatMap((s) => s.rings.flat());
const minX = Math.min(...all.map((p) => p[0]));
const minY = Math.min(...all.map((p) => p[1]));
const width = Math.ceil((Math.max(...all.map((p) => p[0])) - minX) * SCALE + PAD * 2);
const height = Math.ceil((Math.max(...all.map((p) => p[1])) - minY) * SCALE + PAD * 2);
const at = (v) => Math.round(v * 10) / 10;
const d = (list) => list.map((ring) => `M${ring.map(([x, y]) => `${at((x - minX) * SCALE + PAD)} ${at((y - minY) * SCALE + PAD)}`).join("L")}Z`).join("");

const out = {
  attribution: "Office for National Statistics boundaries: local authority districts, May 2025, generalised and simplified (Contains OS data © Crown copyright and database right 2025).",
  width,
  height,
  districts: shapes.map((s) => [s.code, s.name, d(s.rings)]).sort((a, b) => a[0].localeCompare(b[0])),
  behind: behind.map((s) => [s.name, edgeOf([d(s.rings)])]),
};
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
console.log(`Saved ${out.districts.length} council areas, ${width}x${height}, ${(JSON.stringify(out).length / 1024).toFixed(1)} KB`);
