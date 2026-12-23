// Which peer is which dot on How peers vote. data/lordsPeerVotes.json holds, for each peer, one letter for each vote (c for, n against, . not there); the chamber draws
// each side a party at a time, so the names are handed out in the same order.

// The peers on one side of one vote, as [id, name, party, voted] rows.
function voters(peers, peerVotes, divisionId, letter) {
  const at = peerVotes.ids.indexOf(divisionId);
  if (at < 0) return [];
  return Object.entries(peerVotes.v)
    .filter(([id, record]) => record[at] === letter && peers[id])
    .map(([id]) => ({ id: Number(id), name: peers[id][0], party: peers[id][1], voted: peers[id][4] }))
    .sort((a, b) => a.party.localeCompare(b.party) || a.name.localeCompare(b.name));
}

// `groups` is the side as drawn: [{party, n}]. Returns one entry for each dot in order, a peer or null. A group with no party of its own ("Other peers") takes whoever
// is left, and so does any seat the party's own list cannot fill.
export function seatNames(groups, peers, peerVotes, divisionId, letter) {
  if (!peers || !peerVotes) return [];
  const all = voters(peers, peerVotes, divisionId, letter);
  const taken = new Set();
  const own = groups.map((g) => {
    const mine = all.filter((p) => p.party === g.party).slice(0, g.n);
    mine.forEach((p) => taken.add(p.id));
    return mine;
  });
  const spare = all.filter((p) => !taken.has(p.id));
  return groups.flatMap((g, i) => Array.from({ length: g.n }, (_, k) => own[i][k] ?? spare.shift() ?? null));
}
