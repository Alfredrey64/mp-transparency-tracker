// lordsNow.js
//
// The arithmetic behind frontend/src/data/lordsNow.json: who is in the House of Lords today, counted from the Members API's own list of current members.
// The site's peers table is added to each day but never has leavers taken out, so the list of current ids written here is what the site uses to hide them.

const LOW = 700;
const HIGH = 1300;

const kindOf = (from) => (/bishop/i.test(from ?? "") ? "bishop" : /judicial/i.test(from ?? "") ? "judicial" : /hereditary/i.test(from ?? "") ? "hereditary" : "life");

// `members` are the `value` objects from Members/Search?House=2&IsCurrentMember=true. `commons` is the items of Parties/StateOfTheParties/1. Throws, so that
// the last good file stays, if either list is the wrong size to be real.
export function lordsNow(members, commons, today) {
  const ids = [...new Set(members.map((m) => m.id))].sort((a, b) => a - b);
  if (ids.length !== members.length) throw new Error("The Members API list has the same peer twice.");
  if (ids.length < LOW || ids.length > HIGH) throw new Error(`The Members API gave ${ids.length} peers, which cannot be right.`);
  const mps = commons.reduce((t, p) => ({ total: t.total + p.value.total, women: t.women + p.value.female }), { total: 0, women: 0 });
  if (mps.total < 600 || mps.total > 650) throw new Error(`The Members API gave ${mps.total} MPs, which cannot be right.`);

  const parties = new Map();
  const away = new Map();
  const kinds = { life: 0, judicial: 0, bishop: 0, hereditary: 0 };
  let women = 0;
  let sitting = 0;
  for (const m of members) {
    const name = m.latestParty?.name ?? "Unknown";
    if (!parties.has(name)) parties.set(name, { name, colour: m.latestParty?.backgroundColour || null, total: 0, women: 0 });
    const party = parties.get(name);
    party.total += 1;
    if (m.gender === "F") { party.women += 1; women += 1; }
    kinds[kindOf(m.latestHouseMembership?.membershipFrom)] += 1;
    const status = m.latestHouseMembership?.membershipStatus;
    if (!status || status.statusIsActive) sitting += 1;
    else {
      const why = status.statusDescription ?? "Not sitting";
      away.set(why, (away.get(why) ?? 0) + 1);
    }
  }
  return {
    generatedAt: today,
    total: ids.length,
    sitting,
    women,
    away: [...away].map(([why, n]) => ({ why, n })).sort((a, b) => b.n - a.n || a.why.localeCompare(b.why)),
    parties: [...parties.values()].sort((a, b) => b.total - a.total || a.name.localeCompare(b.name)),
    kinds,
    commons: mps,
    ids,
  };
}
