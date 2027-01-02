// The short view of three centuries of government: governments one after another with the same party in charge become one spell, as long as the years it lasted.
export const govId = (g) => `gov-${g.year}-${g.pm.toLowerCase().replace(/[^a-z]+/g, "-")}`;

// governments: sorted by year, as the saved list is. A spell runs until the next one begins; the last one runs to `now`.
export function spellsOf(governments, now = new Date().getFullYear()) {
  const spells = [];
  for (const g of governments) {
    const last = spells.at(-1);
    if (last && last.party === g.party) last.governments.push(g);
    else spells.push({ party: g.party, from: g.year, governments: [g] });
  }
  return spells.map((s, i) => {
    const to = spells[i + 1]?.from ?? null;
    return { ...s, to, years: (to ?? now) - s.from };
  });
}

// The families the totals at the top are added up by. Anything shared between parties counts as a coalition.
export const FAMILIES = [
  { key: "tory", label: "Conservative and Tory", colour: "#1565C0", test: (p) => p === "Conservative" || p === "Tory" },
  { key: "whig", label: "Whig and Liberal", colour: "#D98E04", test: (p) => p === "Whig" || p === "Liberal" },
  { key: "labour", label: "Labour", colour: "#C8102E", test: (p) => p === "Labour" },
  { key: "shared", label: "Shared between parties", colour: "#6E4B9E", test: () => true },
];

export function yearsByFamily(spells) {
  const totals = FAMILIES.map((f) => ({ ...f, years: 0 }));
  for (const s of spells) totals[FAMILIES.findIndex((f) => f.test(s.party))].years += s.years;
  return totals.filter((t) => t.years > 0).sort((a, b) => b.years - a.years);
}
