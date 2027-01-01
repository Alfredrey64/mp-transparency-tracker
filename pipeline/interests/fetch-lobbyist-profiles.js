// fetch-lobbyist-profiles.js
//
// What this does, in plain terms:
// 1. Reads each registered firm's profile on the Registrar of Consultant Lobbyists' public register: its company number, website, who it says runs it,
//    whether it follows a code of conduct, and the clients it declared for the latest quarter.
// 2. For firms with a company number, asks Companies House when the company was set up, what business it has on file, and who controls it.
// 3. Writes frontend/src/data/lobbyistProfiles.json, which the firm boxes on the Lobbying register page read. Names and roles only: no addresses.
//    A firm whose page cannot be read keeps what was saved for it; if many fail, the file is left as it was.
//
// A file written in the last six days is left alone unless FORCE=1.
//
// Run it with: node pipeline/interests/fetch-lobbyist-profiles.js

import "dotenv/config";
import { readFileSync, writeFileSync, existsSync } from "fs";
import { fetchRetry } from "../shared/httpFetch.js";
import { current } from "../news/companyRegister.js";
import { officerName } from "../donors/companyRecords.js";
import { pageTurn, pager, parseClients, parseList, parsePeople, parseProfile, sameName, viewState } from "./lobbyistProfiles.js";

const OUTPUT = "frontend/src/data/lobbyistProfiles.json";
// the site's list of who is registered now; the register's search also holds firms that have left
const REGISTER = "frontend/src/data/consultantLobbyists.json";
const SITE = "https://orcl.my.site.com";
const CH = "https://api.company-information.service.gov.uk/company/";
const AGENT = { "User-Agent": "Mozilla/5.0 (compatible; DomesdayLive data refresh)" };
const REFRESH_AFTER_DAYS = 6;
const MOST_PAGES = 30;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// one visit to the register: its cookies go with the page turns
async function open(path, jar, body) {
  await sleep(350);
  const res = await fetchRetry(`${SITE}${path}`, {
    method: body ? "POST" : "GET",
    headers: { ...AGENT, Cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; "), ...(body ? { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" } : {}) },
    body,
  }, { timeoutMs: 60_000 });
  if (!res.ok) throw new Error(`${res.status} for ${path}`);
  for (const line of res.headers.getSetCookie?.() ?? []) {
    const [pair] = line.split(";");
    const at = pair.indexOf("=");
    if (at > 0) jar.set(pair.slice(0, at), pair.slice(at + 1));
  }
  return res.text();
}

// Every page of a paged table: `read` takes the page's HTML and returns its rows.
async function allPages(path, jar, first, formEnds, words, read) {
  const rows = read(first);
  let html = first;
  let state = viewState(first);
  const next = pager(first, formEnds, words);
  if (!next) return rows;
  const seen = new Set(rows.map((r) => JSON.stringify(r)));
  for (let page = 2; page <= MOST_PAGES; page += 1) {
    html = await open(path, jar, pageTurn(state, next));
    state = { ...state, ...viewState(html) };
    const fresh = read(html).filter((r) => !seen.has(JSON.stringify(r)));
    // the last page's link still answers, with nothing new
    if (!fresh.length) break;
    fresh.forEach((r) => seen.add(JSON.stringify(r)));
    rows.push(...fresh);
  }
  return rows;
}

async function firms() {
  const jar = new Map();
  const first = await open("/CLR_Search", jar);
  // the search page holds two lists; only the first is the firms
  return allPages("/CLR_Search", jar, first, "j_id78", "Next Page", parseList);
}

async function profile(id) {
  const jar = new Map();
  const path = `/CLR_Public_Profile?id=${id}`;
  const html = await open(path, jar);
  const out = parseProfile(html);
  if (!out) throw new Error("not a profile page");
  const clients = await allPages(path, jar, html, "clientsForm", "Next clients", parseClients);
  const people = parsePeople(html);
  return { ...out, id, clients, people: people.slice(0, 8), ...(people.length > 8 ? { morePeople: people.length - 8 } : {}) };
}

async function ask(path) {
  // Companies House allows 600 requests in five minutes.
  await sleep(550);
  const res = await fetchRetry(`${CH}${path}`, { headers: { Authorization: "Basic " + Buffer.from(`${process.env.COMPANIES_HOUSE_API_KEY}:`).toString("base64") } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Companies House error: ${res.status}`);
  return res.json();
}

async function company(number) {
  const about = await ask(number);
  if (!about?.company_name) return null;
  const control = await ask(`${number}/persons-with-significant-control?items_per_page=100`);
  const officers = await ask(`${number}/officers?items_per_page=100`);
  const out = { name: about.company_name, made: about.date_of_creation, codes: about.sic_codes ?? [] };
  if (about.type) out.type = about.type;
  if (about.company_status && about.company_status !== "active") out.status = about.company_status;
  const owners = current(control?.items);
  if (owners.length) out.owners = owners;
  const serving = (officers?.items ?? []).filter((o) => !o.resigned_on && /director|llp.*member/.test(o.officer_role ?? "") && o.name);
  if (serving.length) out.directors = serving.slice(0, 8).map((o) => officerName(o.name));
  if (serving.length > 8) out.moreDirectors = serving.length - 8;
  return out;
}

// Who sits above an owning company, one step up, when that owner is itself on the UK register.
async function above(owners) {
  for (const owner of owners) {
    if (!owner.number) continue;
    const control = await ask(`${owner.number}/persons-with-significant-control?items_per_page=100`);
    const up = current(control?.items);
    if (up.length) owner.above = up.map(({ name }) => name);
  }
}

async function main() {
  const previous = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, "utf8")) : { firms: {} };
  if (previous.checkedOn && !process.env.FORCE && (Date.now() - Date.parse(previous.checkedOn)) / 86400000 < REFRESH_AFTER_DAYS) {
    return console.log("The lobbying firms' profiles were read in the last six days, so they were left as they are (set FORCE=1 to read them again).");
  }
  const found = await firms();
  if (found.length < 150) throw new Error(`Only ${found.length} firms were found on the register, so ${OUTPUT} was left as it is.`);
  const registered = JSON.parse(readFileSync(REGISTER, "utf8"));
  // filed under the name the site's own list uses, so the two always meet
  const list = registered.flatMap(({ name }) => { const hit = found.find((f) => sameName(f.name, name)); return hit ? [{ name, id: hit.id }] : []; });
  const limit = Number(process.env.LIMIT) || list.length;
  console.log(`${found.length} profiles on the register; ${list.length} of the ${registered.length} firms registered now were matched.`);
  const next = {};
  const failed = [];
  for (const [i, { name, id }] of list.slice(0, limit).entries()) {
    try {
      const firm = await profile(id);
      if (firm.number) {
        const record = await company(firm.number);
        if (record) {
          if (record.owners) await above(record.owners);
          firm.company = record;
        }
      }
      next[name] = firm;
    } catch (error) {
      failed.push(`${name}: ${error.message}`);
      if (previous.firms[name]) next[name] = previous.firms[name];
      if (failed.length >= 25 && failed.length > i / 2) break;
    }
    if ((i + 1) % 25 === 0) console.log(`  ${i + 1} read`);
  }
  failed.forEach((line) => console.warn(line));
  if (failed.length > Math.max(10, list.length / 10)) throw new Error(`${failed.length} firms could not be read, so ${OUTPUT} was left as it is.`);
  const sorted = Object.fromEntries(Object.keys(next).sort((a, b) => a.localeCompare(b, "en")).map((k) => [k, next[k]]));
  writeFileSync(OUTPUT, `${JSON.stringify({ checkedOn: new Date().toISOString().slice(0, 10), firms: sorted }, null, 1)}\n`);
  console.log(`Saved ${Object.keys(sorted).length} firms to ${OUTPUT}.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
