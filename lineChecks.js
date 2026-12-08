// Pure helpers for check-lines.js.

export function billProblems(bills, lines, fingerprint) {
  const titled = bills.filter((b) => String(b.long_title ?? "").trim());
  return {
    missing: titled.filter((b) => !lines[b.bill_id]),
    changed: titled.filter((b) => lines[b.bill_id] && lines[b.bill_id][0] !== fingerprint(b.long_title)),
  };
}

// Parties of at least ten voters where more than one in ten went the other way: worth a look for a free vote.
export function splitParties(division) {
  const tallies = new Map();
  for (const [list, i] of [[division.Ayes, 0], [division.AyeTellers, 0], [division.Noes, 1], [division.NoTellers, 1]]) {
    for (const m of list ?? []) {
      const t = tallies.get(m.Party) ?? [0, 0];
      t[i]++;
      tallies.set(m.Party, t);
    }
  }
  return [...tallies]
    .filter(([party, [a, n]]) => party !== "Independent" && a + n >= 10 && Math.min(a, n) / (a + n) > 0.1)
    .map(([party, [a, n]]) => `${party} ${a} to ${n}`);
}
