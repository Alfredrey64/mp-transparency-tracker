// What the amendment in a House of Lords vote actually was. The vote's record gives only a number ("moved amendment 28, to leave out clause 6"); Parliament's Bills
// API holds the amendment itself, sometimes with the proposer's own explanation, and the printed bill holds the heading of the clause it touches. Pure rules here.

// The amendment a vote was on: "moved amendment 28" or "amendment 5A". Null when the record names none.
export function amendmentNumber(note) {
  return /\bamendment\s+(\d+[A-Z]{0,3})\b/i.exec(String(note ?? ""))?.[1].toUpperCase() ?? null;
}

const decode = (text) => String(text ?? "")
  .replace(/<[^>]+>/g, " ")
  .replace(/&rsquo;|&#8217;/g, "’")
  .replace(/&lsquo;|&#8216;/g, "‘")
  .replace(/&ldquo;|&#8220;/g, "“")
  .replace(/&rdquo;|&#8221;/g, "”")
  .replace(/&mdash;|&#8212;/g, "—")
  .replace(/&ndash;|&#8211;/g, "–")
  .replace(/&nbsp;|&#160;/g, " ")
  .replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'")
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ")
  .trim();

// A bill's name with what changes over its life taken off: "[HL]", "Bill" or "Act 2026", brackets and the kind of apostrophe.
export function billKey(title) {
  return String(title ?? "")
    .replace(/\[(HL|Lords)\]/gi, "")
    .replace(/\b(Bill|Act)\b(\s+\d{4})?/g, "")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/gi, " ")
    .trim()
    .toLowerCase();
}

// What to type into Parliament's bill search to find it: the words before any bracket.
export const searchWords = (title) => String(title ?? "").split(/\s*(\(|\[|\bBill\b)/)[0].replace(/’/g, "'").trim();

// The newest bill of that name, since a name comes round again (Finance Bill, Armed Forces Bill).
export function pickByName(items, title) {
  return (items ?? []).filter((b) => billKey(b.shortTitle) === billKey(title)).sort((a, b) => b.billId - a.billId)[0] ?? null;
}

// Headings by clause and schedule number, from the bill's XML. A clause is <section eId="sec_6"> with its number and heading first inside it.
export function headingsFrom(xml) {
  const read = (re) => {
    const out = {};
    for (const m of String(xml ?? "").matchAll(re)) {
      const heading = decode(m[2].replace(/<\?[^>]*>/g, ""));
      if (heading && !(m[1] in out)) out[m[1]] = heading;
    }
    return out;
  };
  return {
    clauses: read(/<section\b[^>]*\beId="sec_(\d+[A-Z]*)"[\s\S]*?<heading\b[^>]*>([\s\S]*?)<\/heading>/g),
    schedules: read(/<hcontainer\b[^>]*\beId="sched_(\d+[A-Z]*)"[\s\S]*?<heading\b[^>]*>([\s\S]*?)<\/heading>/g),
  };
}

// The heading a new clause arrives with: the first short line after "insert the following new Clause—".
export function newClauseHeading(lines) {
  const at = lines.findIndex((l) => /insert the following new (clause|schedule)/i.test(l));
  if (at < 0) return null;
  const heading = lines.slice(at + 1).map((l) => l.replace(/^[“"‘']+/, "").replace(/[”"’']+$/, "").trim()).find(Boolean);
  return heading && heading.length <= 160 ? heading : null;
}

const cut = (text, max) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max))}…`);

// What the page shows for one vote: what the amendment would have done in a sentence, the wording of the change, and the proposer's explanation where they gave one.
export function amendmentRecord(amendment, headings) {
  const lines = (amendment.amendmentLines ?? []).map((l) => decode(l.text)).filter(Boolean);
  const schedule = amendment.clause == null && amendment.schedule != null;
  const number = amendment.clause ?? amendment.schedule;
  const place = number == null ? null : `${schedule ? "Schedule" : "Clause"} ${number}`;
  const heading = number == null ? null : (schedule ? headings?.schedules : headings?.clauses)?.[String(number)] ?? null;
  const named = place ? `${place}${heading ? `, “${heading}”` : ""}` : null;
  const added = newClauseHeading(lines);
  const first = lines[0] ?? "";

  let does;
  if (added) does = `Add a new ${/new schedule/i.test(lines.join(" ")) ? "schedule" : "clause"} to the bill, headed “${added}”.`;
  else if (/^leave out (clause|schedule) \d+[A-Z]*\.?$/i.test(first) && named) does = `Take the whole of ${named}${heading ? "," : ""} out of the bill.`;
  else if (named) does = `Change the wording of ${named}.`;
  else if (/title/i.test(first)) does = "Change the bill’s title.";
  else does = "Change part of the bill’s wording.";

  const why = decode(amendment.explanatoryText);
  return {
    number: amendment.marshalledListText,
    does,
    ...(lines.length ? { wording: cut(lines.join(" "), 420) } : {}),
    ...(why ? { why: cut(why, 600) } : {}),
  };
}

// The bill print the amendment was written against: the newest Lords "Bill" with XML published before the day of the vote.
export function printBefore(publications, date, house = "Lords") {
  const printed = house === "Lords" ? /^HL Bill/i : /^(HC )?Bill/i;
  return (publications ?? [])
    .filter((p) => p.publicationType?.name === "Bill" && printed.test(p.title ?? "") && (p.displayDate ?? "").slice(0, 10) < date && (p.files ?? []).some((f) => f.contentType === "text/xml"))
    .sort((a, b) => b.displayDate.localeCompare(a.displayDate))
    .map((p) => ({ publication: p.id, file: p.files.find((f) => f.contentType === "text/xml").id }))[0] ?? null;
}

// The stages of a bill, in one House, that were sitting on the day of the vote. A day can hold a timetable motion as well as the stage that has the amendments.
export function stagesOn(stages, date, house = "Lords") {
  return (stages ?? []).filter((s) => s.house === house && (s.stageSittings ?? []).some((x) => (x.date ?? "").slice(0, 10) === date));
}
