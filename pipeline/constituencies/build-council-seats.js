// Builds frontend/src/data/councilSeats.json: for each council area in England, the Westminster seats that cover part of it, so the map of mayors can show the MPs
// for a council. Only seat names are kept: the MPs themselves come from constituencies.json, which the daily refresh keeps up to date.
// Run it by hand when council or constituency boundaries change: `node pipeline/constituencies/build-council-seats.js`.
//
// Source: Office for National Statistics, "Ward to Westminster Parliamentary Constituency to Local Authority District (2024)" lookup, Open Government Licence v3.0.
// Each ward is put in one seat (best fit), so a seat that only clips the edge of a council area may not be listed.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRetry } from "../shared/httpFetch.js";

const LOOKUP = "https://services1.arcgis.com/ESMARspQHYMw9BZ9/arcgis/rest/services/WD24_PCON24_LAD24_UTLA24_UK_LU/FeatureServer/0/query";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(HERE, "..", "..", "frontend", "src", "data", "councilSeats.json");

const rows = [];
for (let offset = 0; offset < 100000; ) {
  const url = `${LOOKUP}?where=${encodeURIComponent("LAD24CD LIKE 'E%'")}&outFields=LAD24CD,LAD24NM,PCON24NM&returnGeometry=false&resultOffset=${offset}&resultRecordCount=1000&orderByFields=ObjectId&f=json`;
  const res = await fetchRetry(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(body.error.message);
  const got = body.features ?? [];
  rows.push(...got.map((f) => f.attributes));
  if (!got.length || !(body.exceededTransferLimit || got.length >= 1000)) break;
  offset += got.length;
}

// The councils as the map draws them. The lookup carries 2024 codes, and a few councils have been given new codes since (Barnsley and Sheffield in 2025), so a
// council the code does not find is found by its name.
const { districts } = JSON.parse(fs.readFileSync(path.join(path.dirname(OUT), "mayorMap.json"), "utf8"));
const byCouncil = new Map();
for (const [code, name] of districts) {
  let mine = rows.filter((r) => r.LAD24CD === code);
  if (!mine.length) mine = rows.filter((r) => r.LAD24NM === name);
  if (!mine.length) throw new Error(`No seats for ${name} (${code}), so ${OUT} was left alone`);
  byCouncil.set(code, new Set(mine.map((r) => r.PCON24NM)));
}
const seatNames = new Set([...byCouncil.values()].flatMap((set) => [...set]));
// England has 543 seats; fewer means the lookup answered in part.
if (seatNames.size !== 543) throw new Error(`Only ${seatNames.size} seats came back, so ${OUT} was left alone`);

const councils = Object.fromEntries([...byCouncil].sort(([a], [b]) => a.localeCompare(b)).map(([code, set]) => [code, [...set].sort((a, b) => a.localeCompare(b))]));
fs.writeFileSync(OUT, `${JSON.stringify({ source: "Office for National Statistics ward to constituency lookup, 2024 (Open Government Licence)", councils })}\n`);
console.log(`Written: ${byCouncil.size} council areas, ${seatNames.size} seats.`);
