// Builds src/data/boundaryChanges.json from the Boundary Commission for England's final recommendations workbook (2023 review of Westminster constituencies).
//
//   node scripts/build-boundary-changes.mjs
//
// The review is finished and the seats were first used at the 2024 general election, so this is run once, and again only when the next review reports (about 2031). The workbook's
// address is the one the commission lists under "Data and resources" on its site.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readXlsx } from "../../pipeline/shared/xlsx-lite.js";
import { fetchRetry } from "../../pipeline/shared/httpFetch.js";
import { buildBoundaries } from "./boundary-lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(here, "../src/data/boundaryChanges.json");
const PAGE = "https://boundarycommissionforengland.independent.gov.uk/data-and-resources";
const FILE = "https://boundarycommissionforengland.independent.gov.uk/wp-content/uploads/2026/06/441089_2023-06-27-Final-recommendations-key-facts-document.xlsx";

const res = await fetchRetry(FILE, { headers: { "User-Agent": "Mozilla/5.0" } }, { timeoutMs: 90_000 });
if (!res.ok) throw new Error(`The Boundary Commission answered ${res.status} for its workbook`);
const data = buildBoundaries(readXlsx(Buffer.from(await res.arrayBuffer())));
if (!data) {
  console.error(`The workbook was not as expected, so ${OUT} was left as it is.`);
  process.exit(1);
}
fs.writeFileSync(OUT, JSON.stringify({ source: FILE, page: PAGE, builtAt: new Date().toISOString().slice(0, 10), ...data }) + "\n");
console.log(`Wrote ${data.total} English seats (${data.unchanged} unchanged from the seat they replaced).`);
