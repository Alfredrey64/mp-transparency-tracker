// An amount as the register gives it: whole pounds as £1,338, anything else with both pence figures (£41.40, not £41.4).
export function exactPounds(amount) {
  const n = Number(amount);
  const places = Number.isInteger(n) ? 0 : 2;
  return `£${n.toLocaleString("en-GB", { minimumFractionDigits: places, maximumFractionDigits: places })}`;
}

const LONG_DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function formatDate(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return LONG_DATE.format(d);
}

// "3 hours ago" rather than a bare timestamp, for the one place (the
// homepage's "kept up to date" stat) where the point is to show a claim
// of freshness is actually true right now, not just assert a schedule.
// Deliberately coarse — nobody needs second-level precision on "how
// recently was the data pipeline last run", and round numbers read
// faster than exact ones at a glance.
export function timeAgo(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d)) return null;
  const seconds = Math.max(0, Math.floor((Date.now() - d.getTime()) / 1000));
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days}d ago`;
  return formatDate(dateStr);
}

const CATEGORY_SHORT_NAMES = {
  "Donations and other support (including loans) for activities as an MP": "Donations & Support",
  "Gifts, benefits and hospitality from UK sources": "Gifts & Hospitality",
  "Gifts, benefits and hospitality from sources outside the UK": "Overseas Gifts & Hospitality",
  "Gifts and benefits from sources outside the UK": "Overseas Gifts & Hospitality",
  "Visits outside the UK": "Overseas Visits",
  "Land and property (within or outside the UK)": "Land & Property",
  "Shareholdings": "Shareholdings",
  "Employment and earnings": "Outside Employment",
  "Employment and earnings - Ongoing paid employment": "Outside Employment",
  "Employment and earnings - Ad hoc payments": "One-off Payment",
  "Miscellaneous": "Miscellaneous",
  "Family members employed": "Family Member Employed",
  "Family members engaged in third-party lobbying": "Family Member Lobbying",
};

// Categories that represent an ongoing outside job or role, as distinct from
// a one-off payment (e.g. a single speech fee) or a family member's own
// interest. This is what the Register of Members' Financial Interests uses
// to distinguish "still doing this" from "was paid once for this".
export const ONGOING_ROLE_CATEGORIES = ["Employment and earnings", "Employment and earnings - Ongoing paid employment"];

export function shortCategory(category) {
  return CATEGORY_SHORT_NAMES[category] ?? category;
}

// The register's own summary text often already ends with "- £1,234.00" —
// once that figure is shown as its own value elsewhere (a right-aligned
// amount, say), repeating it inside the sentence too just looks like a
// typo, so it's trimmed off here.
export function stripTrailingAmount(text) {
  return (text ?? "").replace(/\s*-\s*£[\d,]+(\.\d+)?\s*$/, "");
}

// The SNP's official registered colour (fff685) is a very bright, saturated
// yellow that's hard to read as text/borders and clashes with the rest of
// the palette — swap it everywhere for the app's existing muted gold token,
// which still reads unmistakably as "SNP yellow" without the glare.
const COLOUR_OVERRIDES = {
  fff685: "#C9A227",
};

export function partyColour(hex, fallback) {
  if (!hex) return fallback;
  const normalized = hex.replace("#", "").toLowerCase();
  if (COLOUR_OVERRIDES[normalized]) return COLOUR_OVERRIDES[normalized];
  return hex.startsWith("#") ? hex : `#${hex}`;
}

export function timeInOffice(startDate) {
  if (!startDate) return null;
  const start = new Date(startDate);
  const now = new Date();
  const years = now.getFullYear() - start.getFullYear() -
    (now < new Date(now.getFullYear(), start.getMonth(), start.getDate()) ? 1 : 0);
  return years <= 0 ? "less than a year" : `${years} year${years === 1 ? "" : "s"}`;
}

const NAMED_CODES = { amp: "&", nbsp: " ", quot: '"', apos: "'", lt: "<", gt: ">", pound: "£", euro: "€", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", ndash: "–", mdash: "—", hellip: "…" };

// Plain words from the bits of web page Parliament sends as text. A paragraph or line break becomes a space, so two sentences are never run together.
export function stripHtml(text) {
  if (!text) return text;
  return text
    .replace(/<\/(p|div|li|h[1-6]|tr)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (code, name) => {
      if (name[0] !== "#") return NAMED_CODES[name.toLowerCase()] ?? code;
      const n = name[1] === "x" || name[1] === "X" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : code;
    })
    .replace(/[ \t\u00a0]{2,}|\u00a0/g, " ")
    .replace(/ +([.,;:])(?=\s|$)/g, "$1")
    .trim();
}

export function initials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

// IPSA's financial years arrive as "26_27" (April 2026 to March 2027).
// Shown as "2026/27", the way they're written everywhere else.
export function financialYearLabel(raw) {
  const m = String(raw ?? "").match(/^(\d{2})_(\d{2})$/);
  return m ? `20${m[1]}/${m[2]}` : String(raw ?? "");
}

// A number with its word, the word matching the number: "1 seat", "2,000 seats". For words that do not just add an s, give the plural.
export function counted(n, one, many = `${one}s`) {
  return `${Number(n).toLocaleString("en-GB")} ${Number(n) === 1 ? one : many}`;
}
