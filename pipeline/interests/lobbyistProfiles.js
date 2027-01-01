// lobbyistProfiles.js
//
// Reads the pages of the Registrar of Consultant Lobbyists' public register (a Salesforce site): the list of firms, one firm's profile, and the
// "next page" steps both of them use. Pure, so it is tested without a network (see lobbyistProfiles.test.js).
// Addresses are on the register but are never kept.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", deg: "°", pound: "£", euro: "€", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", eacute: "é", egrave: "è", uuml: "ü", ouml: "ö", auml: "ä" };
export const decode = (s) =>
  String(s ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e.toLowerCase()] ?? all;
  });

const clean = (html) => decode(String(html ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

// The page as a run of its pieces of text, in order, so a value can be read as "what follows this heading".
export function textRun(html) {
  return decode(String(html ?? "").replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, "\u0001"))
    .split("\u0001").map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
}

const after = (run, label) => {
  const i = run.indexOf(label);
  return i > -1 ? run[i + 1] ?? null : null;
};

// The cells of one table, found by the end of its id.
function cells(html, tableId) {
  const out = [];
  const at = new RegExp(`<table[^>]*id="[^"]*${tableId}"[\\s\\S]*?<tbody[^>]*>([\\s\\S]*?)</tbody>`).exec(html)?.[1] ?? "";
  for (const row of at.match(/<tr[\s\S]*?<\/tr>/g) ?? []) out.push([...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => clean(m[1])));
  return out;
}

// The firms on one page of the search list: [{ name, id }].
export function parseList(html) {
  const out = [];
  for (const row of String(html).match(/<tr[\s\S]*?<\/tr>/g) ?? []) {
    const id = /CLR_Public_Profile\?id=([A-Za-z0-9]+)/.exec(row)?.[1];
    const name = clean(/<td[^>]*>([\s\S]*?)<\/td>/.exec(row)?.[1]);
    if (id && name) out.push({ name, id });
  }
  return out;
}

export function parseClients(html) {
  return ["clientsTableLeft", "clientsTableRight"].flatMap((id) => cells(html, id).map((r) => r[0]).filter(Boolean));
}

export function parsePeople(html) {
  return ["affiliatesTableLeft", "affiliatesTableRight"].flatMap((id) => cells(html, id).filter((r) => r[0]).map((r) => [r[0], r[1] ?? ""]));
}

// { number, website, trading, quarter, code, codeLink } from a firm's profile page, or null when the page is not a profile.
export function parseProfile(html) {
  const run = textRun(html);
  if (!run.includes("Key registration information")) return null;
  const out = {};
  const number = after(run, "Company Number");
  if (number && /^[A-Z0-9]{6,8}$/i.test(number)) out.number = number.toUpperCase().padStart(8, "0");
  const website = after(run, "Website");
  if (website && /^(https?:\/\/|www\.)[^\s]+\.[^\s]+$/i.test(website)) out.website = website.replace(/^www\./i, "https://www.").replace(/^http:/i, "https:");
  const trading = after(run, "Alternative trading names");
  if (trading && trading !== "Registered since") out.trading = trading;
  const quarter = run.map((s) => /^Current client list \((.+)\)$/.exec(s)?.[1]).find(Boolean);
  if (quarter) out.quarter = quarter;
  const asks = run.findIndex((s) => s.startsWith("Is there in place an undertaking"));
  if (asks > -1 && /^(yes|no)$/i.test(run[asks + 1] ?? "")) out.code = /^yes$/i.test(run[asks + 1]);
  const where = run.findIndex((s) => s.startsWith("Details of where the code of conduct"));
  if (where > -1 && /^https?:\/\/\S+$/i.test(run[where + 1] ?? "")) out.codeLink = run[where + 1];
  return out;
}

// The link that turns a page: { form, link } for the one whose words are `words`, inside a form whose id ends with `formEnds`.
export function pager(html, formEnds, words) {
  const link = new RegExp(`<a[^>]*id="([^"]*${formEnds}:[^":]+)"[^>]*>\\s*${words}\\s*</a>`).exec(html)?.[1];
  return link ? { form: link.slice(0, link.lastIndexOf(":")), link } : null;
}

// The hidden fields a page turn has to send back.
export function viewState(html) {
  const out = {};
  for (const name of ["com.salesforce.visualforce.ViewState", "com.salesforce.visualforce.ViewStateVersion", "com.salesforce.visualforce.ViewStateMAC"]) {
    const tag = new RegExp(`<input[^>]*name="${name.replace(/\./g, "\\.")}"[^>]*>`).exec(html)?.[0];
    const value = tag && /value="([^"]*)"/.exec(tag)?.[1];
    if (value) out[name] = decode(value);
  }
  return out;
}

export function pageTurn(state, { form, link }) {
  return new URLSearchParams({ AJAXREQUEST: "_viewRoot", [form]: form, ...state, [link]: link }).toString();
}

// "Ltd" and "Limited", capitals and punctuation aside: is it the same name?
export const sameName = (a, b) => {
  const plain = (s) => String(s ?? "").toLowerCase().replace(/&/g, "and").replace(/\blimited\b/g, "ltd").replace(/\bpublic limited company\b/g, "plc").replace(/[^a-z0-9]/g, "");
  return plain(a) !== "" && plain(a) === plain(b);
};
