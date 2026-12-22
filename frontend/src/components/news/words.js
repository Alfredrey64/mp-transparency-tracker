import { SOURCES } from "../../lib/newsFeeds";

export const NAMES = Object.fromEntries(SOURCES.map((s) => [s.key, s.name]));

// The outlets whose own site icon is saved in public/outlets. The others are given letters.
export const WITH_ICON = new Set(["bbc", "gbnews", "guardian", "independent", "mirror", "express", "sun", "inews", "standard", "cityam", "politicshome", "politicscouk", "fullfact", "ifg"]);

export function ago(at, now = Date.now()) {
  const mins = Math.max(0, Math.round((now - at) / 60e3));
  if (mins < 60) return mins <= 1 ? "just now" : `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return hours === 1 ? "an hour ago" : `${hours} hours ago`;
  return "yesterday or earlier";
}

export const day = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

// The short form people know a department by; for one not listed, its initials.
const SHORT = [[/^prime minister/i, "No 10"], [/health/i, "DHSC"], [/ministry of justice/i, "MoJ"], [/defence/i, "MoD"], [/home office/i, "HO"], [/treasury/i, "HMT"], [/foreign/i, "FCDO"], [/transport/i, "DfT"], [/education/i, "DfE"], [/work and pensions/i, "DWP"], [/environment/i, "Defra"], [/housing/i, "HCLG"], [/energy/i, "ESNZ"], [/cabinet office/i, "CO"]];
export function shortFor(name) {
  const known = SHORT.find(([re]) => re.test(name));
  if (known) return known[1];
  const words = String(name).replace(/\b(department|ministry|office|of|for|the|and)\b/gi, " ").split(/[\s,&]+/).filter(Boolean);
  return words.map((w) => w[0].toUpperCase()).slice(0, 4).join("") || "UK";
}
