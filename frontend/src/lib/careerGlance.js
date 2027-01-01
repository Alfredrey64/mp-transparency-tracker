// The four facts under the chart in "Career so far": time served, elections, committees and party, worked out from summarise() and buildEvents() in careerTimeline.js.
// Pure, so it can be tested. The ranks and the chart of them over time are lib/careerClimb.js.
import { buildEvents, duration, mergeSeats, monthYear, ms } from "./careerTimeline";

// Whole years completed, as the banner at the top of the page counts them.
const whole = (n) => (n >= 1 ? `${Math.floor(n)}` : n > 0 ? "<1" : "0");
const years = (value) => `${value} ${value === "1" || value === "<1" ? "year" : "years"}`;
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const newest = (a, b) => (b.start ?? "").localeCompare(a.start ?? "");

export function careerStrips(s, detail, now = Date.now()) {
  const when = (start, end) => `${monthYear(start)} to ${end ? monthYear(end) : "now"}`;
  const item = (title, start, end, more) => ({ title, when: when(start, end), length: duration(start, end, now), current: !end, start, ...more });
  // what pressing an entry opens
  const about = (kind, title, start, end, more) => ({ event: { kind, title, start, end: end || null, ...more } });

  // years in one House: when it began (and ended), and whether there was a gap
  const time = (key, label, spells, total) => {
    const sorted = spells.filter((spell) => spell[0]).sort((a, b) => a[0].localeCompare(b[0]));
    if (!sorted.length) return null;
    const first = sorted[0][0];
    const last = sorted[sorted.length - 1][1];
    const line = sorted.length > 1 ? `First from ${monthYear(first)}, with a break` : last ? `${monthYear(first)} to ${monthYear(last)}` : `Since ${monthYear(first)}`;
    const value = whole(total);
    return { key, value: Math.floor(total), head: `${years(value)} in the ${label}`, line, items: sorted.map(([start, end]) => item(`In the ${label}`, start, end, about(key, `In the House of ${label}`, start, end))).reverse() };
  };

  const seats = mergeSeats(detail.s);
  const commons = time("commons", "Commons", detail.h.length ? detail.h : seats.map((seat) => [seat.start, seat.end]), s.yearsInCommons);
  const lords = detail.lords?.length ? time("lords", "Lords", detail.lords, s.yearsInLords) : null;

  let elections = null;
  if (s.electionsWon || s.electionsLost) {
    const won = seats.filter((seat) => seat.elected > 0);
    const lost = detail.l.map(([seat, date]) => ({ title: seat, sub: "Stood and lost", when: monthYear(date), start: date, mark: "lost", lost: { name: seat, date } }));
    // one medal for each contest, oldest first, so wins and losses read as they happened (a seat's wins are counted together from when it was first held)
    const medals = [
      ...won.flatMap((seat) => Array.from({ length: seat.elected }, (_, i) => ({ won: true, seat: seat.name, at: seat.start, n: i }))),
      ...detail.l.map(([seat, date]) => ({ won: false, seat, at: date, n: 0 })),
    ].sort((a, b) => (a.at ?? "").localeCompare(b.at ?? "") || a.n - b.n);
    elections = {
      key: "elections", head: `${plural(s.electionsWon, "election", "elections")} won, ${s.electionsLost ? `${s.electionsLost} lost` : "none lost"}`, medals,
      items: [...won.map((seat) => ({ title: seat.name, sub: `Elected ${seat.elected === 1 ? "once" : `${seat.elected} times`}`, when: when(seat.start, seat.end), start: seat.start, mark: "won", seat: { name: seat.name, start: seat.start, end: seat.end || null } })), ...lost].sort(newest),
    };
  }

  const list = buildEvents(detail).filter((e) => e.kind === "committee").sort((a, b) => Number(b.ongoing) - Number(a.ongoing) || newest(a, b));
  const committees = {
    key: "committees",
    head: s.committeesNow ? `Sits on ${plural(s.committeesNow, "committee", "committees")} now` : list.length ? "Not on a committee now" : "No committee on record",
    line: list.length > s.committeesNow ? `${list.length} in all` : null,
    // the standing committees first: a bill committee only sits for the few weeks its bill takes
    tags: [...list].sort((a, b) => Number(b.ongoing) - Number(a.ongoing) || Number(/\bBill\b/.test(a.title)) - Number(/\bBill\b/.test(b.title))).map((e) => ({ name: e.title, current: e.ongoing })),
    items: list.map((e) => item(e.title, e.start, e.end, { sub: e.sub, ...about("committee", e.title, e.start, e.end, { sub: e.sub }) })),
  };

  let party = null;
  const spells = detail.p ?? [];
  if (spells.length) {
    const [name] = spells[spells.length - 1];
    party = {
      key: "party", name,
      head: s.partyChanges ? `${name} now` : `${name} throughout`,
      line: s.partyChanges ? `Changed ${s.partyChanges === 1 ? "once" : `${s.partyChanges} times`}, counting spells as an independent` : "Same party throughout",
      segments: spells.filter((r) => r[1]).map(([n, start, end]) => ({ name: n, weight: Math.max(1, (end ? ms(end) : now) - ms(start)), from: start.slice(0, 4), to: end ? end.slice(0, 4) : "now" })),
      items: [...spells].reverse().map(([n, start, end]) => item(n, start, end, about("party", n, start, end, { name: n }))),
    };
  }
  return { commons, lords, elections, committees, party };
}
