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
