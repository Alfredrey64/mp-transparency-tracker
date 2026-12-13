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
// A peer has a profile under the Lords; an MP under the number the site gives them (`mpIds` maps Parliament's number to it).
export const profileOf = (minister, mpIds) => (minister.house === 2 ? `#/lords/${minister.id}` : mpIds?.get(minister.id) ? `#/mp/${mpIds.get(minister.id)}` : null);
export const jobsOf = (minister) => minister.roles.map((r) => `${r.role}, ${r.department}`);

// The colour each kind of interest is drawn in, wherever it appears. It is never the only sign of the kind: an icon and the words go with it.
export const KIND_COLOURS = {
  financial: "#0F7B6C", directorships: "#2C6BB0", family: "#7C5CD6", appointments: "#B7791F", charities: "#C0456B",
  constituency: "#3E7C3A", previous: "#5B6784", unions: "#B4532A", other: "#6B7280",
};

// Everyone, or those who list one kind of thing.
export const FILTERS = [
  ["all", "All ministers", () => true],
  ...SECTIONS.map(([key, title]) => [key, title, (m) => Boolean(m.interests[key]?.length)]),
];

// How many ministers list each kind, in the order the site shows the kinds.
export const kindCounts = (ministers) => SECTIONS.map(([key, title]) => ({ key, title, count: ministers.filter((m) => m.interests[key]?.length).length }));
export const departmentsOf = (ministers) => [...new Set(ministers.flatMap((m) => m.roles.map((r) => r.department)))].sort((a, b) => a.localeCompare(b));

// Ministers whose name, job, department or declared words contain what was typed.
export function searchMinisters(ministers, query, filter = "all", department = "") {
  const test = FILTERS.find(([key]) => key === filter)?.[2] ?? (() => true);
  const needle = query.trim().toLowerCase();
  return ministers.filter((m) => test(m) && (!department || m.roles.some((r) => r.department === department)) && (!needle || [m.name, ...jobsOf(m), ...Object.values(m.interests).flat()].join("\n").toLowerCase().includes(needle)));
}

export const countOf = (ministers) => ({
  ministers: ministers.length,
  withFamily: ministers.filter((m) => m.interests.family?.length).length,
  familyLines: ministers.reduce((n, m) => n + (m.interests.family?.length ?? 0), 0),
});
