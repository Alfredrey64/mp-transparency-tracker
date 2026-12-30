// The tiles on the Career tab's "Career so far", worked out from summarise() and buildEvents() in careerTimeline.js. Pure, so it can be tested.
// Each tile is one figure, one plain sentence about it, and the dated entries behind it, newest first. Colours match the lanes of the chart below.
import { buildEvents, duration, mergeSeats, monthYear } from "./careerTimeline";

// Whole years completed, as the banner at the top of the page counts them.
const whole = (n) => (n >= 1 ? `${Math.floor(n)}` : n > 0 ? "<1" : "0");
const unit = (value, one, many) => (value === "1" || value === "<1" ? one : many);
const newest = (a, b) => (b.start ?? "").localeCompare(a.start ?? "");

export function glanceStats(s, detail, now = Date.now()) {
  const events = buildEvents(detail);
  const when = (start, end) => `${monthYear(start)} to ${end ? monthYear(end) : "now"}`;
  const entry = (e) => ({ title: e.title, sub: e.sub, when: when(e.start, e.end), length: duration(e.start, e.end, now), current: e.ongoing });
  const of = (kind) => events.filter((e) => e.kind === kind).sort(newest);

  // years in one House: the figure, when it began (and ended), and whether there was a gap
  const time = (key, colour, label, spells, total) => {
    const sorted = [...spells].sort((a, b) => a[0].localeCompare(b[0]));
    const first = sorted[0][0];
    const last = sorted[sorted.length - 1][1];
    const line = sorted.length > 1 ? `First from ${monthYear(first)}, with a break` : last ? `${monthYear(first)} to ${monthYear(last)}` : `Since ${monthYear(first)}`;
    const value = whole(total);
    const items = sorted.map(([start, end]) => ({ title: label, when: when(start, end), length: duration(start, end, now), current: !end })).reverse();
    return { key, colour, label, value, unit: unit(value, "year", "years"), line, items };
  };
  const posts = (key, colour, label, kind, one, many) => {
    const list = of(kind);
    const current = list.find((e) => e.ongoing);
    const value = String(list.length);
    return {
      key, colour, label, value, unit: unit(value, one, many), empty: !list.length,
      line: current ? `Now: ${current.title}` : list.length ? `Latest: ${list[0].title}` : "None on record",
      items: list.map(entry),
    };
  };

  const stats = [];
  if (detail.lords?.length) stats.push(time("lords", "#9B4FE0", "In the Lords", detail.lords, s.yearsInLords));
  const commons = detail.h.length ? detail.h : mergeSeats(detail.s).map((seat) => [seat.start, seat.end]);
  if (commons.some((spell) => spell[0])) stats.push(time("commons", "#1E4FB8", "In the Commons", commons.filter((spell) => spell[0]), s.yearsInCommons));

  if (s.electionsWon || s.electionsLost) {
    const won = mergeSeats(detail.s).filter((seat) => seat.elected > 0).map((seat) => ({
      title: seat.name, sub: `Elected ${seat.elected === 1 ? "once" : `${seat.elected} times`}`, when: when(seat.start, seat.end), start: seat.start, mark: "won",
    }));
    const lost = detail.l.map(([seat, date]) => ({ title: seat, sub: "Stood and lost", when: monthYear(date), start: date, mark: "lost" }));
    stats.push({
      key: "elections", colour: "#4F6FD8", label: "Elections", value: String(s.electionsWon), unit: "won",
      line: s.electionsLost ? `${s.electionsLost} lost` : "None lost on record", items: [...won, ...lost].sort(newest),
    });
  }

  stats.push(posts("gov", "#1FA97C", "Government", "gov", "post", "posts"));
  stats.push(posts("shadow", "#D98A14", "Shadow front bench", "opp", "post", "posts"));

  const committees = of("committee").sort((a, b) => Number(b.ongoing) - Number(a.ongoing) || newest(a, b));
  const value = String(committees.length);
  stats.push({
    key: "committees", colour: "#2F8FBF", label: "Committees", value, unit: unit(value, "committee", "committees"), empty: !committees.length,
    line: s.committeesNow ? `Sitting on ${s.committeesNow} now` : committees.length ? "Not sitting on one now" : "None on record", items: committees.map(entry),
  });

  const spells = detail.p ?? [];
  if (spells.length) {
    const [name] = spells[spells.length - 1];
    stats.push({
      key: "party", colour: "#8A6D3B", label: "Party", value: name, words: true,
      line: s.partyChanges ? `Changed ${s.partyChanges === 1 ? "once" : `${s.partyChanges} times`}, counting spells as an independent` : "Same party throughout",
      items: [...spells].reverse().map(([party, start, end]) => ({ title: party, when: when(start, end), length: duration(start, end, now), current: !end })),
    });
  }
  return stats;
}
