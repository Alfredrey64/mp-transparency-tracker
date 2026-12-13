// fetch-consultant-lobbyists.js
//
// What this does, in plain terms:
// 1. Downloads the current register from the Registrar of Consultant Lobbyists' own site (the "Download Current Yearly Register" CSV).
// 2. Turns it into the list behind the Lobbying register page (see consultantLobbyists.js) and writes frontend/src/data/consultantLobbyists.json.
// 3. If the download fails, or does not look like the register, the old file is kept and the run fails, so the pipeline report says so.
//
// The register changes a few times a month, so a file written in the last six days is left alone unless FORCE=1.
//
// Run it with: node pipeline/interests/fetch-consultant-lobbyists.js

import { readFileSync, writeFileSync, existsSync, statSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { parseRegister, changes } from "./consultantLobbyists.js";

const OUTPUT = "frontend/src/data/consultantLobbyists.json";
const SOURCE = "https://orcl.my.site.com/bg_CurrentYearsRegister";
const REFRESH_AFTER_DAYS = 6;

async function main() {
  const before = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : null;
  if (before && !process.env.FORCE && (Date.now() - statSync(OUTPUT).mtimeMs) / 86400000 < REFRESH_AFTER_DAYS) {
    return console.log("The consultant lobbyists list was rebuilt in the last six days, so it was left as it is (set FORCE=1 to rebuild).");
  }
  const res = await fetchRetry(SOURCE, { headers: { "User-Agent": "Mozilla/5.0 (compatible; DomesdayLive data refresh)" } }, { timeoutMs: 90_000 });
  if (!res.ok) throw new Error(`${res.status} for ${SOURCE}, so ${OUTPUT} was left as it is.`);
  const list = parseRegister(await res.text());
  if (!list) throw new Error(`The download did not look like the register, so ${OUTPUT} was left as it is.`);
  const { added, removed } = changes(before, list);
  writeFileSync(OUTPUT, JSON.stringify(list, null, 2) + "\n");
  console.log(`Wrote ${OUTPUT}: ${list.length} firms (${added} added, ${removed} no longer listed).`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
