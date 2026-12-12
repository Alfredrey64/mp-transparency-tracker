// How a donor's name is read, so one donor is one donor wherever the site adds money up. The two registers type names by hand:
// "Ms Heather J Craven" and "Heather Craven", "J.C. Bamford Excavators Ltd" and "JC Bamford Excavators Limited".
//
// This file has no imports, so the daily scripts can use it too. Pages should use lib/donorIdentity.js, which adds what the
// registers themselves say (company numbers) and the few links checked by hand.
//
// The rule behind every rule: leaving two spellings apart is a smaller mistake than merging two different donors.

// Text that stands where a name should be.
const NOT_A_NAME = /^(agreement\b.*|payment (received|expected)\b.*|undisclosed|confidential|anonymous|n\/?a|none)$/i;

export function isDonorName(name) {
  const s = String(name ?? "").trim();
  return s !== "" && !NOT_A_NAME.test(s);
}

const TITLES = new Set("mr mrs ms miss mx dr doctor sir dame lord lady baron baroness viscount viscountess prof professor rev reverend revd cllr councillor".split(" "));
const PEER_TITLES = new Set("lord lady baron baroness viscount viscountess".split(" "));
const LEADING_WORDS = new Set(["the", "rt", "hon", "right", "honourable"]);
const POSTNOMINALS = new Set("obe mbe cbe kbe dbe gbe bem kcb kcmg kc qc dl jp mp msp ms frsa fca phd".split(" "));
// A name holding one of these is an organisation, whatever it starts with ("Sir Robert McAlpine Ltd", "Baron App Inc").
const ORG_WORDS = new Set(
  ("ltd limited plc llp lp inc cic group trust foundation society association club union council party university college company committee institute centre embassy " +
    "services holdings partners partnership agency fund forum network federation campaign project office bank media uk international solicitors chambers estate estates " +
    "properties investments capital consulting consultants management events news tv radio app appg co and for").split(" ")
);
const SURNAME_STARTS = new Set(["van", "von", "de", "der", "den", "del", "della", "da", "di", "du", "le", "la", "st"]);
const LEGAL_ENDINGS = new Set(["ltd", "limited", "plc", "llp", "inc", "cic"]);

const POSTCODE = /\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/i;
const JOB = /\b(director|chief|chair|chairman|chairwoman|ceo|founder|president|manager)\b/i;
const ASIDE = /^((a|an|formerly|previously|known as|knows as|trading as|t\/a|via|now|dec'd|deceased|company no)\b|\d+(\.\d+)?%$)/i;

const words = (s) => s.split(/\s+/).filter(Boolean);

function isAcronymOf(inside, before) {
  const letters = inside.replace(/\s+(ltd|limited|plc)\.?$/i, "").replace(/[^A-Za-z]/g, "");
  if (letters.length < 2 || letters !== letters.toUpperCase()) return false;
  const initials = words(before.toLowerCase().replace(/[^a-z0-9]+/g, " ")).map((w) => w[0]).join("");
  let from = 0;
  for (const letter of letters.toLowerCase()) {
    const at = initials.indexOf(letter, from);
    if (at < 0) return false;
    from = at + 1;
  }
  return true;
}

// Takes out asides: addresses, job titles, "(a company controlled by …)", "(BPI)" after the words it stands for.
function withoutAsides(raw) {
  let s = String(raw ?? "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[‘’ʼ]/g, "'").replace(/\s+/g, " ").trim();
  if (POSTCODE.test(s) && s.includes(",")) s = s.slice(0, s.indexOf(",")).trim();
  const comma = s.indexOf(",");
  if (comma > 0 && JOB.test(s.slice(comma)) && words(s.slice(0, comma)).length <= 4) s = s.slice(0, comma).trim();

  // "Baron Sainsbury of Turville (David Sainsbury)": the person's own name is the one in brackets.
  const peer = s.match(/^(?:the )?(?:rt\.? hon\.? )?(?:the )?(?:lord|lady|baron|baroness|viscount|viscountess)\b[^([]*[([]\s*([A-Za-z'-]+(?: [A-Za-z'.-]+)+)\s*[)\]]\s*$/i);
  if (peer && !JOB.test(peer[1]) && !ASIDE.test(peer[1])) return peer[1];

  return s
    .replace(/[([]([^()[\]]*)[)\]]/g, (whole, inside, at) => {
      const text = inside.trim();
      if (ASIDE.test(text) || JOB.test(text) || isAcronymOf(text, s.slice(0, at))) return " ";
      return ` ${text} `;
    })
    .replace(/\s+/g, " ")
    .trim();
}

// J C Bamford -> jc bamford, so the dotted and undotted forms meet.
function joinInitials(list) {
  const out = [];
  let run = "";
  for (const w of list) {
    if (w.length === 1 && /[a-z]/.test(w)) { run += w; continue; }
    if (run) out.push(run);
    run = "";
    out.push(w);
  }
  if (run) out.push(run);
  return out;
}

// { full, short, middles }: full is the whole cleaned name; short is what it is grouped by. They differ only for a person
// written with middle names or initials, where short is the first name and surname.
export function readName(raw, { person = false } = {}) {
  const cleaned = withoutAsides(raw).toLowerCase().replace(/&/g, " and ").replace(/'/g, "");
  // The word pairs written with a hyphen between them ("Clement-Jones"), which are one surname.
  const hyphened = new Set([...cleaned.matchAll(/([a-z0-9]+)-(?=([a-z0-9]+))/g)].map((m) => `${m[1]} ${m[2]}`));
  let list = words(cleaned.replace(/[^a-z0-9]+/g, " "));
  if (!list.length) return { full: "", short: "", middles: [] };

  const looksOrg = (ws) => ws.some((w) => ORG_WORDS.has(w));
  let title = 0;
  while (title < list.length - 1 && (TITLES.has(list[title]) || LEADING_WORDS.has(list[title]))) title += 1;
  const stripped = list.slice(0, title);
  const titled = stripped.some((w) => TITLES.has(w)) && !looksOrg(list.slice(title));
  if (titled) {
    list = list.slice(title);
    while (list.length > 1 && POSTNOMINALS.has(list[list.length - 1])) list.pop();
    const of = list.indexOf("of");
    if (of > 0 && stripped.some((w) => PEER_TITLES.has(w))) list = list.slice(0, of);
  } else if (list.length > 2 && !looksOrg(list)) {
    while (list.length > 2 && POSTNOMINALS.has(list[list.length - 1])) list.pop();
  }

  const initialsBetween = list.length > 2 && list[0].length > 1 && list[list.length - 1].length > 1 && list.slice(1, -1).every((w) => /^[a-z]$/.test(w)) && !looksOrg(list);
  // The register's own "individual" mark is sometimes on a body, so it only counts for something shaped like a person's name.
  const markedPerson = person && list.length <= 5 && !looksOrg(list) && !list.includes("of");
  const isPerson = titled || initialsBetween || markedPerson;

  if (!isPerson) {
    if (list[0] === "the" && list.length > 1) list = list.slice(1);
    let legal = false;
    while (list.length > 1 && (LEGAL_ENDINGS.has(list[list.length - 1]) || (legal && (list[list.length - 1] === "company" || list[list.length - 1] === "co")))) {
      legal = true;
      list.pop();
    }
    const key = joinInitials(list).join(" ");
    return { full: key, short: key, middles: [] };
  }

  let from = list.length - 1;
  while (from > 1 && (SURNAME_STARTS.has(list[from - 1]) || hyphened.has(`${list[from - 1]} ${list[from]}`))) from -= 1;
  const middles = list.slice(1, from);
  const full = joinInitials(list).join(" ");
  const short = middles.length ? [list[0], ...list.slice(from)].join(" ") : full;
  return { full, short, middles };
}

// The spelling to show for a group, without Mr, Mrs, Ms, Miss or Mx: not the shouted one, not one with a middle initial
// when there is one without, then the one used most.
export function bestSpelling(spellings) {
  const counts = new Map();
  for (const raw of spellings) {
    const name = String(raw ?? "").trim().replace(/\s+/g, " ").replace(/^(mr|mrs|ms|miss|mx)\.? (?=\S+ )/i, "");
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const shouted = (s) => (s === s.toUpperCase() && /[A-Z]{4}/.test(s) ? 1 : 0);
  const initialled = (s) => (/^\S{2,} (?:[A-Z]\.? )+\S{2,}$/.test(s) ? 1 : 0);
  return [...counts.keys()].sort((a, b) => shouted(a) - shouted(b) || initialled(a) - initialled(b) || counts.get(b) - counts.get(a) || a.length - b.length || a.localeCompare(b))[0] ?? "";
}
