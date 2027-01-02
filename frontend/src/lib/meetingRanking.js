// Which organisations got the most meetings, counted from the departments' returns. Only organisations the site can name with certainty are counted (data/organisationMatches.json,
// the same spellings used everywhere else), and a meeting attended by several of them counts once for each.
import { organisationsIn } from "./organisationMatch";

// Things on the list of names that are not organisations anyone would expect in a ranking.
const NOT_ORGANISATIONS = new Set(["10 Downing Street", "Hillsborough Law", "Mayor of London"]);

// "GMB (trade union)" reads as "GMB"; the bracket is there to tell one encyclopaedia article from another.
export const shortName = (article) => article.replace(/ \([^)]*\)$/, "").replace(/ plc$/i, "");

// [{ key, name, ids: Set of meeting ids, ministers: [[minister, meetings]] }], most meetings first.
export function rankOrganisations(meetings, matches) {
  const found = new Map();
  for (const m of meetings) {
    for (const article of organisationsIn(m.organisation, matches)) {
      if (NOT_ORGANISATIONS.has(article)) continue;
      if (!found.has(article)) found.set(article, { ids: new Set(), by: new Map() });
      const f = found.get(article);
      f.ids.add(m.id);
      f.by.set(m.minister, (f.by.get(m.minister) ?? 0) + 1);
    }
  }
  return [...found]
    .map(([key, f]) => ({ key, name: shortName(key), ids: f.ids, ministers: [...f.by].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) }))
    .sort((a, b) => b.ids.size - a.ids.size || b.ministers.length - a.ministers.length || a.name.localeCompare(b.name));
}

export const initials = (name) => name.split(/[\s-]+/).filter((w) => /^[A-Z0-9]/.test(w)).slice(0, 2).map((w) => w[0]).join("");
