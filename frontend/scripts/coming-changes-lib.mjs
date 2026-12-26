// Holds each typed entry in src/data/comingChanges.js against the official page it links to: is the page still there, does it still say the new figure, and has it been
// updated since the list was last read? Pure; scripts/audit-content.mjs asks GOV.UK and passes the answers in.

export const govPath = (url) => (/^https:\/\/www\.gov\.uk\//.test(url ?? "") ? new URL(url).pathname : null);

// Every word of a GOV.UK content answer that a reader would see, as one string without markup.
export function pageText(body) {
  const parts = [];
  const walk = (value) => {
    if (typeof value === "string") parts.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  walk([body?.title, body?.description, body?.details]);
  return parts.join(" ").replace(/<[^>]+>/g, " ").replace(/&pound;/g, "£").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");
}

// The new figure an entry states, which its source should state too. (The old one is often not repeated on a page about the change.)
export const figuresOf = (change) => [change.to].filter((f) => /^£[\d,.]+$|^\d+(\.\d+)?%$/.test(f ?? ""));

const says = (text, figure) => {
  const bare = figure.replace(/[£,]/g, "").replace(/\.00$/, "");
  const escaped = bare.replace(/[.%]/g, "\\$&");
  return new RegExp(`(?<![\\d.])${escaped}(?![\\d]|\\.\\d)`).test(text.replace(/(\d),(?=\d{3})/g, "$1"));
};

// What needs a look, for one entry and the answer for its page ({ body } or { failed } or { missing }).
export function changeFindings(change, answer, checked) {
  const name = `What changes for you: ${change.title}`;
  if (answer.missing) return [{ name, problem: `its source page has gone (${change.source[1]}). Find where it moved and update src/data/comingChanges.js` }];
  if (answer.failed) return [{ name, problem: `its source page could not be asked this week (${answer.failed})` }];
  const out = [];
  if (answer.body.withdrawn_notice?.withdrawn_at) out.push({ name, problem: `GOV.UK has withdrawn its source page (${change.source[1]}). Check whether the change still happens` });
  const text = pageText(answer.body);
  const gone = figuresOf(change).filter((f) => !says(text, f));
  if (gone.length) out.push({ name, problem: `its source page no longer says ${gone.join(" or ")}. Read ${change.source[1]} and correct the entry` });
  const updated = String(answer.body.public_updated_at ?? "").slice(0, 10);
  if (updated > checked) out.push({ name, problem: `GOV.UK updated the source page on ${updated}, after the list was last read (${checked}). Read ${change.source[1]}, then move the checked date in scripts/hand-kept.mjs` });
  return out;
}
