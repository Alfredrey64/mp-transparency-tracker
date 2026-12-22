// What a committee on someone's career timeline was, worked out from Parliament's Committees and Bills APIs. Pure, so each rule is tested.

export const RECHECK_DAYS = 90;
const DAY = 24 * 60 * 60 * 1000;

export const normName = (s) => String(s ?? "").replace(/\s+/g, " ").trim().toLowerCase();

const ENTITIES = { amp: "&", nbsp: " ", quot: '"', "#39": "'", apos: "'", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", ndash: "–", mdash: "—", lt: "<", gt: ">", pound: "£" };
const decode = (s) => s.replace(/&(#\d+|#x[\da-f]+|[a-z]+\d*);/gi, (all, k) => ENTITIES[k] ?? (k[0] === "#" ? String.fromCodePoint(Number(k[1] === "x" ? `0${k.slice(1)}` : k.slice(1))) : all));

// The committee's own statement of what it does, as plain sentences: paragraphs that are only a link (news headlines) are left out, and it stops at a sentence end.
export function plainPurpose(html, max = 420) {
  const paragraphs = String(html ?? "")
    .split(/<\/(?:p|li|h\d|div)>|<br\s*\/?>/i)
    .filter((p) => p.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim().length > 3)
    .map((p) => decode(p.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").replace(/ ([.,;:])/g, "$1").trim())
    // invitations to follow or sign up are not part of the statement
    .map((p) => p.split(/\b(?:follow (?:us|the committee)|sign up|subscribe|you can follow)\b/i)[0].trim())
    .filter(Boolean);
  let text = "";
  for (const paragraph of paragraphs) {
    for (const sentence of paragraph.match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) ?? []) {
      const next = `${text} ${sentence.trim()}`.trim();
      if (next.length > max) return text || `${next.slice(0, max).replace(/\s+\S*$/, "")}…`;
      text = next;
    }
  }
  return text || null;
}

// The name of the bill a committee was set up for, or null when the committee is not for one bill. A Commons bill committee is listed under the bill's own name.
export function billStem(name) {
  const m = /^(.+? bill)(?: \[(?:hl|lords)\])?(?: (?:special public bill|special|hybrid bill|select|second reading))?(?: committee)?(?: \((?:lords|commons)\))?$/i.exec(String(name ?? "").trim());
  if (!m || /^draft /i.test(name)) return null;
  return m[1];
}

const titleStem = (t) => normName(t).replace(/ \[(hl|lords)\]/g, "").replace(/ (act|bill)( \d{4})?( \(.*\))?$/, "");

// The bill behind a committee, only when exactly one bill carries that name (a name reused in several sessions would be a guess).
export function pickBill(stem, bills) {
  const want = titleStem(stem);
  const same = bills.filter((b) => titleStem(b.shortTitle) === want);
  return same.length === 1 ? same[0] : null;
}

export function committeeRecord(listed, detail, bill, today) {
  const types = (listed.committeeTypes ?? []).map((t) => t.name);
  return {
    id: listed.id,
    house: listed.house ?? null,
    category: listed.category?.name ?? null,
    types,
    from: listed.startDate?.slice(0, 10) ?? null,
    to: listed.endDate?.slice(0, 10) ?? null,
    parent: listed.parentCommittee?.name ?? null,
    purpose: plainPurpose(detail?.purpose ?? detail?.purposeText),
    ...(bill ? { bill: { id: bill.billId, title: bill.shortTitle, type: bill.billTypeId, long: plainPurpose(bill.longTitle) } } : {}),
    checked: today,
  };
}

// The names to read now: ones never read, then ones read longest ago.
export function dueNames(names, previous, today, max = 700) {
  const now = Date.parse(today);
  return [...new Set(names)]
    .filter((n) => !previous[n] || now - Date.parse(previous[n].checked) >= RECHECK_DAYS * DAY)
    .sort((a, b) => String(previous[a]?.checked ?? "").localeCompare(String(previous[b]?.checked ?? "")) || a.localeCompare(b))
    .slice(0, max);
}
