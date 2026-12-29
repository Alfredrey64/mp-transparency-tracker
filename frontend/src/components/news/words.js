import { SOURCES } from "../../lib/newsFeeds";

export const NAMES = Object.fromEntries(SOURCES.map((s) => [s.key, s.name]));

// What is written under a logo, where the full name is too long for the tile.
export const SHORT = { ...NAMES, guardian: "Guardian", independent: "Independent", newsletter: "News Letter", herald: "The Herald", national: "The National", libdemvoice: "Lib Dem Voice", fullfact: "Full Fact", ifg: "Inst. for Government", conhome: "Conservative Home", beltel: "Belfast Telegraph", ft: "Financial Times" };

// Each outlet's mark is saved in public/outlets under its key, apart from these.
export const MARK_FILE = { c4: "channel4" };

// The outlets by kind, as the row of logos is set out. Every outlet read is in exactly one.
export const GROUPS = [
  { key: "broadcast", label: "Broadcasters", short: "Broadcasters", say: "TV and radio. By law their news must be duly impartial.", note: "Bound by law to be impartial", colour: "#2F80ED", keys: ["bbc", "sky", "gbnews", "c4", "stv"] },
  { key: "papers", label: "Newspapers and news sites", short: "Newspapers", say: "Allowed to back a party and argue a side.", note: "Free to take sides", colour: "#1F7A4D", keys: ["guardian", "independent", "mirror", "express", "sun", "mail", "metro", "inews", "standard", "cityam", "ft", "record", "scotsman", "herald", "national", "newsletter", "beltel", "walesonline", "nationcymru", "statesman", "byline"] },
  { key: "specialist", label: "Politics specialists and fact-checkers", short: "Specialists", say: "Follow Westminster closely, explain it or check claims.", note: "Westminster news and checking", colour: "#7A5AF0", keys: ["politicshome", "politicscouk", "fullfact", "ifg", "conversation"] },
  { key: "party", label: "Party and opinion sites", short: "Party sites", say: "Say openly whose side they are on.", note: "Openly on a side", colour: "#C2611C", keys: ["conhome", "libdemvoice", "guido", "novara", "lff"] },
];

export function ago(at, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - at) / 60e3));
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  return "yesterday or earlier";
}

export const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// Who is in post on a given day ("2027-01-01"), and anyone already named to take over. A person may carry `from` or `until`.
export const inPost = (people = [], today) => people.filter((p) => (!p.from || p.from <= today) && (!p.until || today < p.until));
export const nextInPost = (people = [], today) => people.find((p) => p.from && p.from > today) ?? null;

// two letters for someone with no photo, passing over titles
export const initials = (name) => name.split(/\s+/).filter((w) => !/^(lord|sir|sultan|viscount|the|a)$/i.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
