// What the ministers' list (data/ministersInterests.json, fetch-ministers-interests.js) holds, in the order and words the site shows it. The kinds most likely to matter for a
// conflict of interest come first: money, directorships, and the family's interests.
export const SECTIONS = [
  ["financial", "Financial interests"],
  ["directorships", "Directorships"],
  ["family", "Spouse, partner and close family"],
  ["appointments", "Public appointments"],
  ["charities", "Charities and other organisations"],
  ["constituency", "Constituency interests"],
  ["previous", "Previous jobs and roles"],
  ["unions", "Trade unions"],
  ["other", "Other relevant interests"],
];

export const ministerFor = (file, memberId) => file?.ministers.find((m) => m.id === Number(memberId)) ?? null;
export const sectionsOf = (minister) => SECTIONS.map(([key, title]) => ({ key, title, items: minister.interests[key] ?? [] })).filter((s) => s.items.length);
export const jobsOf = (minister) => minister.roles.map((r) => `${r.role}, ${r.department}`);

export const FILTERS = [
  ["all", "All ministers", () => true],
  ["family", "With family interests", (m) => Boolean(m.interests.family?.length)],
  ["financial", "With financial interests", (m) => Boolean(m.interests.financial?.length)],
  ["directorships", "With directorships", (m) => Boolean(m.interests.directorships?.length)],
];

// Ministers whose name, job, department or declared words contain what was typed.
export function searchMinisters(ministers, query, filter = "all") {
  const test = FILTERS.find(([key]) => key === filter)?.[2] ?? (() => true);
  const needle = query.trim().toLowerCase();
  return ministers.filter((m) => test(m) && (!needle || [m.name, ...jobsOf(m), ...Object.values(m.interests).flat()].join("\n").toLowerCase().includes(needle)));
}

export const countOf = (ministers) => ({
  ministers: ministers.length,
  withFamily: ministers.filter((m) => m.interests.family?.length).length,
  familyLines: ministers.reduce((n, m) => n + (m.interests.family?.length ?? 0), 0),
});
