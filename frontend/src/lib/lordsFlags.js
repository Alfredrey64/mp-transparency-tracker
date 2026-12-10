// A peer's votes in areas where they declare an interest (see lib/interestFlags.js for what that does and does not mean). The Lords' record of each peer's vote comes from
// data/lordsPeerVotes.json: the divisions' ids, then one character per division for each peer ("c" Content, "n" Not content, "." did not vote), in the same order as the list in
// data/lordsVotes.json. If the two files are ever from different runs, nothing is flagged rather than a vote being put against the wrong division.

import { categoriseBill, isGovernmentBill } from "./bills";
import { findBill } from "./lordsVotesView";
import { reasonsFor } from "./interestFlags";

export const sameDivisions = (peerVotes, votes) => Boolean(peerVotes?.ids && votes?.list) && peerVotes.ids.length === votes.list.length && peerVotes.ids.every((id, i) => id === votes.list[i].id);

// [{ bill, area, reasons, votes: [{ id, date, side, note }] }], newest bill first. bills: [{ short_title, sponsoring_department }].
export function flaggedBills({ peerId, areas, peerVotes, votes, bills }) {
  const marks = peerVotes?.v?.[String(peerId)];
  if (!marks || !areas?.size || !sameDivisions(peerVotes, votes)) return [];
  const by = new Map();
  votes.list.forEach((d, i) => {
    const side = marks[i];
    if (side !== "c" && side !== "n") return;
    const bill = findBill(d.title, bills);
    if (!bill || !isGovernmentBill(bill)) return;
    const area = categoriseBill(bill).label;
    const reasons = reasonsFor(areas, area);
    if (!reasons.length) return;
    const entry = by.get(bill.short_title) ?? { bill: bill.short_title, row: bill, area, reasons, votes: [] };
    entry.votes.push({ id: d.id, date: d.date, side, note: d.note ?? null, content: d.content, notContent: d.notContent });
    by.set(bill.short_title, entry);
  });
  return [...by.values()].sort((a, b) => b.votes[0].date.localeCompare(a.votes[0].date));
}
