// Puts each minister opposite the person who shadows them. Posts are matched by their own words first, then by the department Parliament files them under,
// so a renamed department or a reshuffle still pairs up.
const bare = (title) => String(title).toLowerCase()
  .replace(/\b(shadow|opposition|secretary of state for|minister for|the|of the exchequer|and first lord of the treasury)\b/g, "")
  .replace(/[^a-z]+/g, " ").trim();

const leads = (post) => /^leader of (hm )?(official )?(his majesty.s )?(official )?opposition|^leader of hm official opposition/i.test(post.title);
const isPm = (post) => /^prime minister/i.test(post.title);
const junior = (post) => /^(parliamentary under.secretary|minister of state)/i.test(post.title);

export function pairBenches({ government = [], opposition = [] }) {
  const used = new Set();
  const opposite = new Map();
  const take = (gov, opp) => { if (opp) { used.add(opp.id); opposite.set(gov.id, opp); } };
  const free = (test) => opposition.find((o) => !used.has(o.id) && test(o));
  const pm = government.find(isPm);
  if (pm) take(pm, free(leads));
  for (const gov of government) if (!opposite.has(gov.id)) take(gov, free((o) => bare(o.title) === bare(gov.title)));
  for (const gov of government) {
    const dept = gov.departments[0]?.id;
    if (!opposite.has(gov.id) && !junior(gov) && dept) take(gov, free((o) => o.departments[0]?.id === dept));
  }
  return {
    pairs: government.filter((g) => opposite.has(g.id)).map((g) => ({ gov: g, opp: opposite.get(g.id) })),
    governmentOnly: government.filter((g) => !opposite.has(g.id)),
    oppositionOnly: opposition.filter((o) => !used.has(o.id)),
  };
}

// Everyone on one bench, once each, in the order their first post comes.
export function people(posts) {
  const seen = new Map();
  for (const post of posts) for (const h of post.holders) if (!seen.has(h.id)) seen.set(h.id, { ...h, post: post.title, postId: post.id });
  return [...seen.values()];
}

// The party most of a bench belongs to, with its colour.
export function benchParty(posts) {
  const count = new Map();
  for (const h of people(posts)) if (h.party) count.set(h.party, { name: h.party, colour: h.colour, n: (count.get(h.party)?.n ?? 0) + 1 });
  return [...count.values()].sort((a, b) => b.n - a.n)[0] ?? { name: "", colour: null };
}
