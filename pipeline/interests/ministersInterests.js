// ministersInterests.js
//
// Reads the government's List of Ministers' Interests from its GOV.UK web page: for each minister, what they have declared as a minister, including the relevant interests of
// a spouse, partner or close family member. Pure functions, no network. Written for fetch-ministers-interests.js.
//
// The page is a heading for each department, then a heading for each minister, then headings for each kind of interest with a list under each. If a kind of heading turns up
// that is not recognised, the reading stops with an error, so that a change of layout is noticed rather than quietly losing entries.

const NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", pound: "£", hellip: "…" };
const decode = (text) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, code) => {
  if (code[0] !== "#") return NAMED[code.toLowerCase()] ?? all;
  return String.fromCodePoint(code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : Number(code.slice(1)));
});
const clean = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

// The kinds of interest, matched on the words of the heading (the numbers in front of them are not reliable from one minister to the next).
export const KINDS = [
  ["family", /spouse|partner|family member/i],
  ["financial", /financial interests?/i],
  ["directorships", /directorships?/i],
  ["appointments", /public appointments?/i],
  ["charities", /charit|non-public organisation/i],
  ["unions", /trade unions?/i],
  ["constituency", /constituency interests?/i],
  ["previous", /previous (employment|roles?)/i],
  ["other", /other relevant\s+interests?/i],
];
export function kindOf(heading) {
  return KINDS.find(([, words]) => words.test(heading))?.[0] ?? null;
}

// The page as a flat run of the parts that matter: headings, list items and paragraphs, in order. A list inside a list item is read as items of its own.
function parts(html) {
  const out = [];
  const tags = /<(\/?)(h[2-5]|li|p|ul|ol)\b[^>]*>/gi;
  let open = null;
  let from = 0;
  let found;
  const close = (to) => {
    if (open) {
      const text = clean(html.slice(from, to));
      if (text) out.push({ tag: open, text });
    }
    open = null;
  };
  while ((found = tags.exec(html))) {
    const [whole, end] = found;
    const tag = found[2].toLowerCase();
    close(found.index);
    if (!end && tag !== "ul" && tag !== "ol") {
      open = tag;
      from = found.index + whole.length;
    }
  }
  return out;
}

const HONOURS = /\b(MP|KC|MBE|OBE|CBE|DBE|KBE|GCB|KCB|CB|CH|PC|QC|FRS|CMG|KCMG|CVO|LVO|BEM|OM|TD|DL)\b/g;
// "The Rt Hon Dan Jarvis MBE MP, Minister of State" is the minister "Dan Jarvis" in the job "Minister of State".
export function splitHeading(heading) {
  const comma = heading.indexOf(",");
  const person = comma < 0 ? heading : heading.slice(0, comma);
  const role = comma < 0 ? "" : heading.slice(comma + 1).trim();
  return { name: person.replace(/^The\s+/i, "").replace(/^Rt\.? Hon\.?\s+/i, "").replace(HONOURS, "").replace(/\s+/g, " ").trim(), role };
}

// The departments, in the list's capitals, set out as ordinary words.
const SMALL = new Set(["of", "the", "for", "and", "in"]);
const CAPITALS = new Set(["hm"]);
export const departmentName = (heading) => heading.split(" / ")[0].toLowerCase()
  .split(" ").map((word, i) => (CAPITALS.has(word) ? word.toUpperCase() : i && SMALL.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1))).join(" ");

// The body of the list's web page as ministers: [{ name, roles: [{ department, role }], interests: { family: [...], ... }, notes: [...] }]. A minister listed under two
// departments is one person with two roles.
export function parseList(html) {
  const people = new Map();
  let department = null;
  let minister = null;
  let kind = null;
  for (const { tag, text } of parts(html)) {
    if (tag === "h2") {
      // The introduction and the guide to the categories come first and are not departments.
      department = /^(introduction|guide to)/i.test(text) ? null : departmentName(text);
      minister = null;
      kind = null;
    } else if (!department) {
      continue;
    } else if (tag === "h3") {
      const { name, role } = splitHeading(text);
      minister = people.get(name) ?? { name, roles: [], interests: {}, notes: [] };
      people.set(name, minister);
      if (!minister.roles.some((r) => r.role === role && r.department === department)) minister.roles.push({ department, role });
      kind = null;
    } else if (tag === "h4" || tag === "h5") {
      kind = kindOf(text);
      if (!kind) throw new Error(`Unrecognised heading "${text}" under ${minister?.name ?? department}: the list's layout has changed.`);
    } else if (minister) {
      // Items under a kind of interest. A long paragraph, or anything before the first kind, is the department's note and is kept as a note.
      if (kind && !(tag === "p" && text.length > 300)) {
        const list = (minister.interests[kind] ??= []);
        if (!list.includes(text)) list.push(text);
      } else if (!minister.notes.includes(text)) minister.notes.push(text);
    } else if (tag === "li") {
      throw new Error(`A list entry under ${department} belongs to no minister: the list's layout has changed.`);
    }
  }
  return [...people.values()];
}

// A name reduced to what two spellings of it share, so the list's "The Lord Collins of Highbury" finds Parliament's "Lord Collins of Highbury".
export const nameKey = (name) => String(name).replace(HONOURS, " ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
  .replace(/[^a-z]+/g, " ").trim().replace(/^((the|rt hon|mr|mrs|ms|miss|dr|sir|dame) )+/, "");

// Gives each minister Parliament's member number and House. `members` is [{ id, name, house }]. A name shared by two members is left unmatched rather than guessed.
export function matchMembers(ministers, members, byHand = {}) {
  const found = new Map();
  for (const m of members) {
    const key = nameKey(m.name);
    found.set(key, found.has(key) && found.get(key)?.id !== m.id ? null : m);
  }
  return ministers.map((minister) => {
    const member = byHand[minister.name] ? members.find((m) => m.id === byHand[minister.name]) : found.get(nameKey(minister.name));
    return member ? { id: member.id, house: member.house, party: member.party ?? null, colour: member.colour ?? null, ...minister } : { id: null, house: null, party: null, colour: null, ...minister };
  });
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// The newest web-page edition among the publication's attachments, by the month and year in its title.
export function newestEdition(attachments) {
  const editions = attachments.flatMap((a) => {
    const when = /interests\s*[:–-]?\s*([a-z]+)\s+(\d{4})\s*\(HTML\)/i.exec(a.title ?? "");
    const month = when ? MONTHS.indexOf(when[1].toLowerCase()) : -1;
    return month < 0 ? [] : [{ order: Number(when[2]) * 12 + month, edition: `${when[1]} ${when[2]}`, path: a.url }];
  });
  const newest = editions.sort((a, b) => b.order - a.order)[0];
  return newest ? { edition: newest.edition, path: newest.path } : null;
}

// What is wrong with a reading, if anything. A list this short or this poorly matched means something has gone wrong, and the saved file should be left alone.
export function problemsWith(ministers) {
  const problems = [];
  const unmatched = ministers.filter((m) => !m.id).map((m) => m.name);
  const family = ministers.filter((m) => m.interests.family?.length).length;
  const empty = ministers.filter((m) => !Object.keys(m.interests).length && !m.notes.length).length;
  if (ministers.length < 80) problems.push(`only ${ministers.length} ministers were read`);
  if (unmatched.length > ministers.length * 0.05) problems.push(`${unmatched.length} ministers could not be matched to a member: ${unmatched.join(", ")}`);
  const noParty = ministers.filter((m) => m.id && !m.party).length;
  if (noParty > ministers.length * 0.05) problems.push(`${noParty} ministers have no party from Parliament`);
  if (family < ministers.length * 0.2) problems.push(`only ${family} ministers have family interests listed`);
  if (empty > ministers.length * 0.2) problems.push(`${empty} ministers have nothing listed at all`);
  return problems;
}
