// write-plain-english.js
//
// What this does, in plain terms:
// 1. Takes the official wording already on file for each committee report, each of the newest statutory instruments and each amendment the Lords voted on, once the fetch
//    scripts (including fetch-official-text.js) have written it.
// 2. Asks an AI model to put each into plain English, using only that wording (see plainEnglish.js for the instruction and the checks a rewrite must pass).
// 3. Saves each rewrite as `plain` on its record in committeeReports.json, statutoryInstruments.json and lordsAmendments.json, and keeps every rewrite in plainEnglish.json,
//    keyed by a hash of the wording it came from. The fetch scripts rebuild their files each day without `plain`, so the next run puts it back from the cache, and only
//    wording that is new or has changed is sent. A day with nothing new makes no requests.
//
// It needs a key for one of two services, and uses the first it finds:
//   GEMINI_API_KEY    Google's Gemini API. It has a free tier that needs no card, so this is the one that costs nothing (get a key at aistudio.google.com/apikey).
//   ANTHROPIC_API_KEY Anthropic's Claude API, which is paid.
// A vote on a change to a bill, in either House, that nobody has explained by hand (voteExplained.json) is explained the same way, in three parts, into voteExplainedAuto.json.
//
// Audit reports, open consultations, the motions shown on MP pages, new standards reports and last session's backbench bills that nobody has put into plain English by hand (plainEntries.json, backbenchLines.json) get one line
// each in plainEntriesAuto.json. There are several hundred motions, so only a few dozen are done in a run and the rest follow on later days.
// Without either it does nothing to the data apart from putting back rewrites already in the cache, and exits cleanly, so a copy of the site without a key never fails. A request
// that fails leaves that record with the official wording only; the pages fall back to it. The free tier has daily limits, so when the service says "too many requests" the run
// stops, keeps everything rewritten so far and carries on from there the next day.
//
// Run it with: GEMINI_API_KEY=... node pipeline/bills/write-plain-english.js

import { existsSync, readFileSync, writeFileSync } from "fs";
import { fetchRetry, mapLimit } from "../shared/httpFetch.js";
import { headingKey } from "../shared/officialText.js";
import { fingerprint } from "../../frontend/src/lib/billText.js";
import { GEMINI_FALLBACKS, GEMINI_MODEL, MODEL, SYSTEM, checkExplained, checkRewrite, entrySource, explainSource, fromCache, instrumentSource, reportSource, toCache, userMessage, voteSource } from "./plainEnglish.js";

const REPORTS = "frontend/src/data/committeeReports.json";
const INSTRUMENTS = "frontend/src/data/statutoryInstruments.json";
const CACHE = "frontend/src/data/plainEnglish.json";
const AMENDMENTS = "frontend/src/data/lordsAmendments.json";
const VOTES = "frontend/src/data/lordsVotes.json";
const COMMONS = "frontend/src/data/commonsAmendments.json";
// The three-part vote explanations: written by hand, and the ones this step writes for votes nobody has got to yet.
const EXPLAINED = "frontend/src/data/voteExplained.json";
const EXPLAINED_AUTO = "frontend/src/data/voteExplainedAuto.json";
// The one-line accounts of audit reports, consultations, motions and standards reports: written by hand, and the ones this step writes.
const ENTRIES = "frontend/src/data/plainEntries.json";
const ENTRIES_AUTO = "frontend/src/data/plainEntriesAuto.json";
const AUDIT = "frontend/src/data/auditReports.json";
const CONSULTATIONS = "frontend/src/data/consultations.json";
const MOTIONS = "frontend/src/data/edmTexts.json";
const STANDARDS = "frontend/src/data/standardsReportAuto.json";
// Last session's backbench bills (fetch-backbench.js) and the lines written for them by hand, each tied to the official title it was written from.
const BACKBENCH = "frontend/src/data/backbenchBills.json";
const BACKBENCH_LINES = "frontend/src/data/backbenchLines.json";
const MOTIONS_PER_RUN = 60;
// The official wording read by fetch-official-text.js, which runs before this.
const OFFICIAL = { reports: "frontend/src/data/officialReports.json", instruments: "frontend/src/data/officialInstruments.json", clauses: "frontend/src/data/officialClauses.json" };
// A first run rewrites a few hundred records; after that only new ones. The cap stops a bug from sending thousands of requests.
const MAX_PER_RUN = 600;

const read = (path, fallback) => (existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : fallback);
const write = (path, value) => writeFileSync(path, `${JSON.stringify(value)}\n`);

// The two services, each a function from (source, key, model) to the text the model wrote. A 401/403 means the key is wrong; a 429 means the free allowance is used up for now.
// Either way there is no point carrying on, so they stop the run (`fatal`) and what was already rewritten is kept.
function check(res) {
  if (res.status === 401 || res.status === 403) throw Object.assign(new Error(`The service refused the key (${res.status})`), { fatal: true });
  if (res.status === 429) throw Object.assign(new Error("The allowance for today is used up; the rest will be done on a later run"), { fatal: true });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
}

// Gemini models that have answered "404 Not Found" in this run.
const gone = new Set();

const PROVIDERS = {
  gemini: {
    model: GEMINI_MODEL,
    // Free tier: spaced out so a run stays inside the per-minute limit.
    concurrency: 1, pauseMs: 4500,
    async rewrite(source, key, model) {
      const base = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";
      // the model asked for, then the fallbacks; one that has answered "not found" is not asked again
      const names = [model, ...GEMINI_FALLBACKS.filter((m) => m !== model)].filter((m) => !gone.has(m));
      for (const name of names) {
        const res = await fetchRetry(`${base}/v1beta/models/${name}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          // newer models can spend some of this allowance thinking before they write, so it is well above the length of a rewrite
          body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM[source.kind] }] }, contents: [{ role: "user", parts: [{ text: userMessage(source) }] }], generationConfig: { maxOutputTokens: 2000 } }),
        });
        if (res.status === 404) {
          gone.add(name);
          console.warn(`  ${name} is not available to this key`);
          continue;
        }
        check(res);
        const body = await res.json();
        return (body.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought).map((p) => p.text ?? "").join("");
      }
      throw Object.assign(new Error("none of the Gemini models named in plainEnglish.js is available to this key"), { fatal: true });
    },
  },
  anthropic: {
    model: MODEL,
    concurrency: 4, pauseMs: 0,
    async rewrite(source, key, model) {
      const res = await fetchRetry(`${process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com"}/v1/messages`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model, max_tokens: 400, system: SYSTEM[source.kind], messages: [{ role: "user", content: userMessage(source) }] }),
      });
      check(res);
      const body = await res.json();
      return body.content?.find((b) => b.type === "text")?.text ?? "";
    },
  },
};

async function main() {
  const reports = existsSync(REPORTS) ? read(REPORTS) : null;
  const instruments = existsSync(INSTRUMENTS) ? read(INSTRUMENTS) : null;
  const amendments = existsSync(AMENDMENTS) ? read(AMENDMENTS) : null;
  const titles = new Map(read(VOTES, { list: [] }).list.map((d) => [String(d.id), d.title]));
  const [officialReports, officialInstruments, officialClauses] = Object.values(OFFICIAL).map((path) => read(path, {}));
  const items = [
    ...(reports?.reports ?? []).map((record) => ({ record, source: reportSource(record, officialReports[record.id]) })),
    ...(instruments?.recent ?? []).map((record) => ({ record, source: instrumentSource(record, officialInstruments[record.id]) })),
    ...Object.entries(amendments?.votes ?? {}).map(([id, record]) => {
      const heading = /Clause \d+[A-Z]?, [“"]([^”"]+)[”"]/.exec(record.does ?? "")?.[1];
      return { record, source: voteSource(id, titles.get(id), record, heading && officialClauses[`${record.bill}:${headingKey(heading)}`]) };
    }),
  ];
  const written = read(EXPLAINED, { lords: {}, commons: {} });
  const unexplained = [
    ...Object.entries(amendments?.votes ?? {}).map(([id, record]) => ({ house: "lords", id, record, title: titles.get(id) })),
    ...Object.entries(read(COMMONS, { votes: {} }).votes).map(([id, record]) => ({ house: "commons", id, record, title: record.title })),
  ].filter((v) => !written[v.house]?.[v.id]);
  for (const { house, id, record, title } of unexplained) {
    const heading = /Clause \d+[A-Z]?, [“"]([^”"]+)[”"]/.exec(record.does ?? "")?.[1];
    items.push({ explains: { house, id }, source: explainSource(house, id, title, record, heading && officialClauses[`${record.bill}:${headingKey(heading)}`]) });
  }
  const byHand = read(ENTRIES, {});
  const entry = (group, id, source) => { if (!byHand[group]?.[id]) items.push({ entry: { group, id }, source }); };
  for (const r of read(AUDIT, { reports: [] }).reports) entry("audit", r.id, entrySource("audit", r.id, r.title, (r.departments ?? []).join(", "), [r.summary, ...(r.found ?? [])].join(" ").slice(0, 2500)));
  for (const c of read(CONSULTATIONS, { items: [] }).items) entry("consultations", c.url, entrySource("consultation", c.url, c.title, c.department, c.summary));
  for (const [id, d] of Object.entries(read(STANDARDS, {}))) entry("standards", id, entrySource("standards", id, "Committee on Standards report", "", [d.offence, d.sanction].filter(Boolean).join(" ")));
  const billsByHand = read(BACKBENCH_LINES, {});
  for (const b of read(BACKBENCH, { bills: [] }).bills) {
    if (billsByHand[b.id]?.[0] !== fingerprint(b.longTitle)) entry("bills", b.id, entrySource("privatebill", b.id, b.title, b.sponsor, b.longTitle));
  }
  // Motions come last: there are the most of them and they already show their own ask.
  for (const [id, m] of Object.entries(read(MOTIONS, {}))) entry("edms", id, entrySource("motion", id, m.title, "", m.text.slice(0, 2500)));
  const usable = items.filter((i) => i.source);

  let cache = read(CACHE, {});
  let motionsLeft = Number(process.env.PLAIN_ENGLISH_MOTIONS ?? MOTIONS_PER_RUN);
  const todo = usable.filter((i) => fromCache(cache, i.source) === undefined && (i.source.kind !== "motion" || motionsLeft-- > 0));
  const name = process.env.GEMINI_API_KEY ? "gemini" : process.env.ANTHROPIC_API_KEY ? "anthropic" : null;
  const provider = name && PROVIDERS[name];
  const key = name === "gemini" ? process.env.GEMINI_API_KEY : process.env.ANTHROPIC_API_KEY;
  const model = process.env.PLAIN_ENGLISH_MODEL || provider?.model;

  if (!key) {
    console.log(todo.length ? `No GEMINI_API_KEY or ANTHROPIC_API_KEY, so ${todo.length} records keep the official wording only.` : "Nothing new to rewrite.");
  } else if (todo.length) {
    const batch = todo.slice(0, MAX_PER_RUN);
    console.log(`  rewriting ${batch.length} of ${todo.length} new records with ${model} (${name})`);
    let fatal = null;
    let failed = 0;
    let rejected = 0;
    let done = 0;
    await mapLimit(batch, provider.concurrency, async ({ source }) => {
      if (fatal) return;
      try {
        const raw = await provider.rewrite(source, key, model);
        // No text at all means the service answered in a way this step does not understand, which is a failure, not a rewrite to remember as unfit.
        if (!raw.trim()) throw new Error("the service returned no text");
        const explained = source.kind === "explain" ? checkExplained(raw, source) : null;
        const text = source.kind === "explain" ? explained && JSON.stringify(explained) : checkRewrite(raw, source);
        // A rewrite that fails the checks is remembered as empty, so the same wording is not sent again every day.
        if (!text) rejected++;
        done++;
        cache = toCache(cache, source, text ?? "");
      } catch (e) {
        if (e.fatal) fatal = e;
        else {
          failed++;
          console.warn(`  no rewrite for ${source.key}: ${e.message}`);
          if (failed >= 5 && done === 0) fatal = Object.assign(new Error("the first five requests all failed, so something is wrong with the key, the model name or the service"), { fatal: true });
        }
      }
    }, { pauseMs: Number(process.env.PLAIN_ENGLISH_PAUSE_MS ?? provider.pauseMs) });
    if (fatal) console.error(`  stopped: ${fatal.message}`);
    // A run with work to do that rewrote nothing has failed, whatever the reason: say so (the step carries on regardless, and the files are still written), so it shows on the
    // run's page and in the data status instead of passing as a quiet day.
    if (!done) {
      process.exitCode = 1;
      console.error(`Nothing could be rewritten out of ${batch.length}: ${fatal?.message ?? "every request failed"}`);
    } else if (fatal && process.env.GITHUB_ACTIONS) console.log(`::warning title=Plain-English rewrites::${done} done, then stopped: ${fatal.message}`);
    console.log(`  ${done - rejected} rewritten, ${rejected} not fit to show, ${failed} failed${fatal ? `, ${batch.length - done - failed} not tried` : ""}`);
  }

  // Put the rewrites on the records, and forget any whose record has gone.
  const live = new Set(usable.map((i) => i.source.key));
  cache = Object.fromEntries(Object.entries(cache).filter(([k]) => live.has(k)));
  let applied = 0;
  const auto = { lords: {}, commons: {} };
  const entries = { audit: {}, consultations: {}, edms: {}, standards: {}, bills: {} };
  for (const { record, explains, entry: line, source } of usable) {
    const text = fromCache(cache, source);
    if (line) {
      if (text) { entries[line.group][line.id] = text; applied++; }
    } else if (explains) {
      if (text) { auto[explains.house][explains.id] = JSON.parse(text); applied++; }
    } else if (text) { record.plain = text; applied++; } else delete record.plain;
  }
  if (reports) write(REPORTS, reports);
  if (instruments) write(INSTRUMENTS, instruments);
  if (amendments) write(AMENDMENTS, amendments);
  write(EXPLAINED_AUTO, auto);
  write(ENTRIES_AUTO, entries);
  write(CACHE, cache);
  console.log(`Wrote ${CACHE}; ${applied} of ${usable.length} records now have a plain-English version.`);
}

main().catch((err) => { console.error(err); process.exit(1); });
