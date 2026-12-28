import { SOURCES } from "../../lib/newsFeeds";

export const NAMES = Object.fromEntries(SOURCES.map((s) => [s.key, s.name]));

// Each outlet's mark is saved in public/outlets under its key, apart from these.
export const MARK_FILE = { c4: "channel4" };

// The outlets by kind, as the row of logos is set out. Every outlet read is in exactly one.
export const GROUPS = [
  { key: "broadcast", label: "Broadcasters", note: "Bound by law to be impartial", colour: "#2F80ED", keys: ["bbc", "sky", "gbnews", "c4", "stv"] },
  { key: "papers", label: "Newspapers and news sites", note: "Free to take sides", colour: "#1F7A4D", keys: ["guardian", "independent", "mirror", "express", "sun", "inews", "standard", "cityam", "ft", "scotsman", "herald", "national", "newsletter", "beltel", "walesonline"] },
  { key: "specialist", label: "Politics specialists and fact-checkers", note: "Westminster news and checking", colour: "#7A5AF0", keys: ["politicshome", "politicscouk", "fullfact", "ifg"] },
  { key: "party", label: "Party and opinion sites", note: "Openly on a side", colour: "#C2611C", keys: ["conhome", "libdemvoice", "guido", "novara"] },
];

export function ago(at, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - at) / 60e3));
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  return "yesterday or earlier";
}

export const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
