// Finds the official website of every company on the Shares and investments page that does not have a hand-written one (src/lib/companyLogos.js), from Wikidata, so each can have its own
// icon saved by fetch-company-logos.mjs. A website is accepted only when it cannot be the wrong business:
//   - the Wikidata entry's name is the company's name (ignoring "plc", "Ltd", "Inc" and the like), and not just similar,
//   - it describes a company, bank, fund, insurer or the like (not a person, place, film or the like),
//   - and exactly ONE entry passes both tests and has an official website (two businesses with the same name are skipped, never guessed between).
// Small private companies (a "Ltd" held by one member) are not asked about: Wikidata almost never has them.
// The answers are kept in src/lib/companyDomainsFound.js, and a company that had no answer is not asked about again for 60 days. Run it by hand, or from the daily refresh:
//   node scripts/find-company-domains.mjs [--all] [--limit=N]      (--all asks again about every company that has no entry)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { expand, byCompany, visibleRows, companyKey } from "../src/lib/holdingsView.js";
import { COMPANY_DOMAINS, NO_LOGO } from "../src/lib/companyLogos.js";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const outFile = path.join(root, "src", "lib", "companyDomainsFound.js");
const API = "https://www.wikidata.org/w/api.php";
const RETRY_DAYS = 60;
const all = process.argv.includes("--all");
const limit = Number(process.argv.find((a) => a.startsWith("--limit="))?.split("=")[1] ?? Infinity);

// Entries saved earlier: { found: { key: domain }, missed: { key: "YYYY-MM-DD" } }. The file is plain JavaScript so the page and these scripts read it the same way.
async function readSaved() {
  try { return (await import(`${outFile}?t=${Date.now()}`)).FOUND ?? { found: {}, missed: {} }; } catch { return { found: {}, missed: {} }; }
}

const norm = (s) => companyKey(s);
const GOOD = /\b(company|corporation|bank|fund|insurer|insurance|group|conglomerate|manufacturer|retailer|firm|multinational|business|enterprise|holding|brand|airline|supermarket|chain|trust|asset manager|investment|utility|operator|producer|developer|publisher|broadcaster|pharmaceutical|technology|software|plc|limited|partnership)\b/i;
const BAD = /\b(human|person|politician|footballer|singer|actor|writer|film|album|song|band|village|town|city|district|river|mountain|species|disambiguation|surname|given name|television series|video game|novel|footballer|painter|ship|locomotive)\b/i;

async function api(params) {
  const url = `${API}?${new URLSearchParams({ format: "json", origin: "*", ...params })}`;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { "user-agent": "DomesdayLive-logo-finder/1.0 (open civic data project)" } });
      if (res.status === 429) { await new Promise((r) => setTimeout(r, 12000 * (attempt + 1))); continue; }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) { if (attempt === 3) throw e; await new Promise((r) => setTimeout(r, 1500)); }
  }
}

const hostOf = (value) => { try { return new URL(value).hostname.replace(/^www\./, "").toLowerCase(); } catch { return null; } };

async function lookup(name) {
  const search = await api({ action: "wbsearchentities", search: name, language: "en", limit: "7", type: "item" });
  const candidates = (search?.search ?? []).filter((c) => norm(c.label) === norm(name));
  if (!candidates.length) return null;
  const got = await api({ action: "wbgetentities", ids: candidates.map((c) => c.id).join("|"), props: "claims|descriptions", languages: "en" });
  const passing = [];
  for (const c of candidates) {
    const entity = got?.entities?.[c.id];
    const description = entity?.descriptions?.en?.value ?? c.description ?? "";
    if (!GOOD.test(description) || BAD.test(description)) continue;
    const sites = (entity?.claims?.P856 ?? []).filter((s) => s.rank !== "deprecated" && s.mainsnak?.datavalue?.value);
    const preferred = sites.find((s) => s.rank === "preferred") ?? sites[0];
    const host = preferred ? hostOf(preferred.mainsnak.datavalue.value) : null;
    if (host) passing.push({ id: c.id, host, description });
  }
  return passing.length === 1 ? passing[0] : null;
}

const saved = await readSaved();
saved.about = saved.about ?? {};
const view = expand(JSON.parse(fs.readFileSync(path.join(root, "src", "data", "shareholdings.json"), "utf8")));
const groups = byCompany(visibleRows(view, { ended: true }), view.people);
const today = new Date().toISOString().slice(0, 10);
const ageDays = (d) => (Date.now() - Date.parse(d)) / 864e5;

function save() {
  const sorted = (o) => Object.fromEntries(Object.entries(o).sort((a, b) => a[0].localeCompare(b[0])));
  fs.writeFileSync(outFile, `// Written by scripts/find-company-domains.mjs: the official website Wikidata gives for each company on the Shares page that has no hand-written one (companyLogos.js), where exactly one\n// Wikidata company has the company's name and a website. "missed" says when a company was last asked about and had no answer. Do not edit by hand: put a hand-checked site in companyLogos.js instead.\nexport const FOUND = ${JSON.stringify({ found: sorted(saved.found), about: sorted(saved.about ?? {}), missed: sorted(saved.missed) }, null, 1)};\n`);
}

let asked = 0, added = 0;
for (const g of groups) {
  if (COMPANY_DOMAINS[g.key] || saved.found[g.key] || NO_LOGO.has(g.key)) continue;
  if (!all && saved.missed[g.key] && ageDays(saved.missed[g.key]) < RETRY_DAYS) continue;
  const name = String(g.name ?? "").trim();
  if (name.length < 3 || name.length > 60 || !/[a-z]{3}/i.test(name) || /[()]/.test(name) && name.length > 40) continue;
  // A small private company held by one member ("Smith Consulting Ltd") is almost never on Wikidata; asking would only slow the run down. It keeps its lettered badge.
  if (/\b(ltd|limited|llp)\b/i.test(name) && g.holders < 2) continue;
  if (asked >= limit) break;
  asked++;
  try {
    const hit = await lookup(name);
    if (hit) { saved.found[g.key] = hit.host; if (hit.description) saved.about[g.key] = hit.description.slice(0, 160); delete saved.missed[g.key]; added++; console.log(`${g.name} -> ${hit.host}  (${hit.id}: ${hit.description})`); }
    else saved.missed[g.key] = today;
  } catch (e) { console.log(`skipped ${g.name}: ${e.message}`); }
  if (asked % 25 === 0) save();
  await new Promise((r) => setTimeout(r, 1000));
}

save();
console.log(`Asked about ${asked} companies, ${added} websites found, ${Object.keys(saved.found).length} in all.`);
