// The plain-English wording for a lobbying firm's box, made only from what is saved about it (data/lobbyistProfiles.json: the Registrar's public profile and Companies
// House). Nothing is guessed: a line the record cannot support is left out, or says that the record does not say.

const STAKE = { 25: "more than a quarter, up to half", 50: "more than half, under three quarters", 75: "three quarters or more" };

const list = (names) => (names.length < 2 ? names[0] ?? "" : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

// What one owner holds: "Holds more than half, under three quarters, of the shares."
export function stakeLine(owner) {
  const parts = [];
  if (owner.shares && owner.votes === owner.shares) parts.push(`holds ${STAKE[owner.shares]} of the shares and votes`);
  else {
    if (owner.shares) parts.push(`holds ${STAKE[owner.shares]} of the shares`);
    if (owner.votes) parts.push(`has ${STAKE[owner.votes]} of the votes`);
  }
  if (owner.board) parts.push("can appoint or remove most of the directors");
  if (!parts.length) parts.push("has significant influence or control over it");
  const text = list(parts);
  return `${text[0].toUpperCase()}${text.slice(1)}.`;
}

// The owners, each with what they hold and, for a company, who is above it.
export const owners = (company) => (company?.owners ?? []).map((o) => ({
  name: o.name,
  number: o.number ?? null,
  holds: stakeLine(o),
  above: o.above?.length ? `Itself controlled by ${list(o.above)}.` : null,
}));

// Why there is no owner to name.
export function noOwners(firm) {
  if (!firm.company) return "The register gives no company number that matches a company record, so this site cannot say who owns it.";
  return "No single person or company is listed as controlling more than a quarter of it. A company with shares traded on a stock market does not have to list one.";
}

export const yearsSince = (iso, today = new Date()) => {
  const then = new Date(`${iso}T00:00:00Z`);
  const before = today.getUTCMonth() < then.getUTCMonth() || (today.getUTCMonth() === then.getUTCMonth() && today.getUTCDate() < then.getUTCDate());
  return today.getUTCFullYear() - then.getUTCFullYear() - (before ? 1 : 0);
};

export const clientWord = (n) => `${n} ${n === 1 ? "client" : "clients"}`;

// Where a firm's client count stands among all the firms read: "more than all but 5 firms on the register", only where it is near the top or it has none.
export function standing(count, all) {
  const more = all.filter((n) => n > count).length;
  if (!count) return null;
  if (more === 0) return "No firm on the register declared more.";
  if (more < 10) return `Only ${more} ${more === 1 ? "firm" : "firms"} on the register declared more.`;
  return null;
}

// The opening paragraph. `kind` is the firm's sort in a few words ("law firm"), or null where the site does not state one.
export function summary({ name, firm, since, focus }) {
  const out = [];
  out.push(`${name} is paid by clients to lobby government ministers for them, and has been on the official register since ${since}.`);
  if (focus) out.push(`What it is generally known for: ${focus[0].toLowerCase()}${focus.slice(1)}.`);
  const who = owners(firm.company);
  if (who.length) out.push(`${list(who.map((o) => o.name))} ${who.length === 1 ? "controls" : "control"} it.`);
  if (firm.quarter) out.push(firm.clients.length ? `It declared ${clientWord(firm.clients.length)} for ${firm.quarter}.` : `The register lists no clients for it for ${firm.quarter}.`);
  return out;
}

// The business the company has on file, in the official classification's words, with its one abbreviation ("not elsewhere classified") written out.
export const onFile = (company, codes) => (company?.codes ?? []).map((c) => codes[c]?.replace(/\s*n\.e\.c\.?/i, " (not listed elsewhere)").replace(/\.$/, "")).filter(Boolean);
