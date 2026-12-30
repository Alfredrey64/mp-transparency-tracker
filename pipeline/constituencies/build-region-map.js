// Builds frontend/src/data/regionMap.json: the outlines of the 12 UK regions and nations as
// small SVG paths, for the maps on the Regions and Your area pages. Run it by hand when the
// boundaries change (rarely): `node pipeline/constituencies/build-region-map.js`. It is not part of the daily refresh.
//
// Boundaries: Office for National Statistics, "Regions (England)" and "Countries (UK)" for December of the newest year it
// publishes, generalised to 500m (BUC). Contains OS data © Crown copyright and database right, licensed under the
// Open Government Licence v3.0. The outlines are simplified further in regionMap.js, which also writes the credit line.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRetry } from "../shared/httpFetch.js";
import { buildRegionMap, buildPlaces, placeKey } from "./regionMap.js";

const SERVICES = "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services";
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "frontend", "src", "data", "regionMap.json");
const OLDEST = 2023;

const query = (layer, field) => `${SERVICES}/${layer}/FeatureServer/0/query?where=1%3D1&outFields=${field}&outSR=4326&f=geojson&maxAllowableOffset=0.004&geometryPrecision=4`;

async function outlines(url) {
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  // The service answers "200 OK" even when it refuses: a withdrawn or locked layer only says so inside the answer.
  if (body.error) throw new Error(body.error.message);
  if (!body.features?.length) throw new Error("no outlines in the answer");
  return body.features;
}

// ONS publishes a new layer each year under the year's name, and closes or renames old ones, so no single address can be relied on.
async function newestOutlines() {
  const refused = [];
  for (let year = new Date().getFullYear(); year >= OLDEST; year--) {
    const yy = String(year).slice(2);
    try {
      const [regions, countries] = await Promise.all([
        outlines(query(`Regions_December_${year}_Boundaries_EN_BUC`, `RGN${yy}CD`)),
        outlines(query(`Countries_December_${year}_Boundaries_UK_BUC`, `CTRY${yy}CD`)),
      ]);
      if (refused.length) console.log(`Not available: ${refused.join("; ")}`);
      return { year, regions, countries };
    } catch (e) {
      refused.push(`December ${year} (${e.message})`);
    }
  }
  throw new Error(`No public outlines found, so ${OUT} was left alone: ${refused.join("; ")}`);
}

const out = buildRegionMap(await newestOutlines());
fs.writeFileSync(OUT, `${JSON.stringify(out)}\n`);
// The centre of every constituency, for the small map on each MP's page.
const answer = await fetchRetry(`${SERVICES}/Westminster_Parliamentary_Constituencies_July_2024_Boundaries_UK_BUC/FeatureServer/0/query?where=1%3D1&outFields=PCON24NM,LAT,LONG&returnGeometry=false&f=json`);
const centres = await answer.json();
if (centres.error) throw new Error(centres.error.message);
const places = buildPlaces(out, centres.features.map((f) => ({ name: f.attributes.PCON24NM, lat: f.attributes.LAT, lon: f.attributes.LONG })), placeKey);
fs.writeFileSync(path.join(path.dirname(OUT), "constituencyPlaces.json"), `${JSON.stringify(places)}\n`);
console.log(`Saved ${Object.keys(places).length} constituency centres.`);
console.log(`Saved ${out.regions.length} regions, ${out.width}x${out.height}, ${(JSON.stringify(out).length / 1024).toFixed(1)} KB. ${out.attribution}`);
