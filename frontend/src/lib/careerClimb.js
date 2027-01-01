// How high an MP has climbed: every post Parliament records, sorted onto six ranks. The sorting goes by the post's title, so a new appointment lands on its step by itself. A title
// that fits none (a party chair, a Deputy Speaker, a special envoy) is kept apart and listed, never guessed onto a step.
import { partyAt } from "./careerElections";
import { duration, mergeSeats, monthYear, ms } from "./careerTimeline";
import { GOVERNMENTS } from "./governments";
import { ELECTIONS } from "./pledgeWindow";

export const STEPS = [
  { key: "mp", label: "Backbencher" },
  { key: "whip", label: "Whip" },
  { key: "junior", label: "Junior post" },
  { key: "state", label: "Minister of state" },
  { key: "cabinet", label: "Cabinet level" },
  { key: "leader", label: "Leader" },
];
const AT = Object.fromEntries(STEPS.map((s, i) => [s.key, i]));

// Each list is read top to bottom and the first match wins, so the narrower titles come first.
const GOVERNMENT = [
  ["leader", /^Prime Minister/],
  ["cabinet", /(?<!Deputy )Chief Whip/],
  ["whip", /Whip|^Lord Commissioner|^Vice.?Chamberlain|^Comptroller \(HM Household|^Treasurer of HM Household/],
  ["junior", /^Parliamentary (Under.?Secretary|Secretary)|^Deputy Leader of the House|^(Economic|Exchequer) Secretary|^Solicitor General/],
  ["cabinet", /^(First )?Secretary of State|^Deputy Prime Minister|^(Home|Foreign) Secretary|^Chancellor|^Lord Chancellor|^Lord President|^Leader of the House|^Chief Secretary|^Attorney General|Chancellor of the Duchy|^President of the Board|^Minister on Leave \(Attorney/],
  ["state", /^Minister of State|^Financial Secretary|^Paymaster General|^Minister without Portfolio|^Minister on Leave/],
  ["junior", /^Minister for /],
];
const OPPOSITION = [
  ["leader", /^Leader of (HM )?(the )?Official Opposition|^Leader of the Opposition/],
  ["cabinet", /^(Opposition|Shadow) Chief Whip/],
  ["whip", /Whip/],
  ["junior", /Spokesperson|^Shadow (Minister|Parliamentary|Financial Secretary|Economic Secretary|Exchequer Secretary|Paymaster|Solicitor|Comptroller|Vice|Deputy Leader)|^Junior Shadow|^(Liberal Democrat|Shadow SNP|Shadow DUP|Shadow PC|Green|SNP|Plaid) /],
  ["cabinet", /^Shadow (First )?(Secretary of State|Chancellor|Home Secretary|Foreign Secretary|Lord Chancellor|Lord President|Leader of the House|Chief Secretary|Attorney General|Deputy Prime Minister)|^Deputy Leader of the Official Opposition/],
];
const PARTY = [["leader", /^(Acting |Co-)?Leader of the .*(Party|Democrats)|^Co-Leader|^Parliamentary Leader/]];
const RULES = { gov: GOVERNMENT, opp: OPPOSITION, party: PARTY };

export function stepFor(title, side) {
  const found = RULES[side]?.find(([, pattern]) => pattern.test(title));
  return found ? AT[found[0]] : null;
}

const newest = (a, b) => Number(b.current) - Number(a.current) || (b.start ?? "").localeCompare(a.start ?? "");

// { steps: STEPS with the posts held on each, top: the highest step held, now: the post held today (the highest if several), other: posts that sit on no step }
export function climb(detail, now = Date.now()) {
  const steps = STEPS.map((s) => ({ ...s, items: [] }));
  const other = [];
  const entry = (title, sub, start, end, side, opens) => ({ title, sub: sub || null, side, start, end: end || null, current: !end, ...(opens ?? { event: { kind: side === "party" ? "other" : side, title, sub: sub || null, start, end: end || null } }), when: `${monthYear(start)} to ${end ? monthYear(end) : "now"}`, length: duration(start, end, now) });
  const place = (title, sub, start, end, side) => {
    if (!start) return;
    const at = stepFor(title, side);
    (at === null ? other : steps[at].items).push(entry(title, sub, start, end, side));
  };
  for (const seat of mergeSeats(detail.s)) steps[0].items.push(entry(`MP for ${seat.name}`, null, seat.start, seat.end, "seat", { seat: { name: seat.name, start: seat.start, end: seat.end || null } }));
  for (const [post, dept, start, end] of detail.g) place(post, dept, start, end, "gov");
  for (const [post, dept, start, end] of detail.o) place(post, dept, start, end, "opp");
  for (const [post, start, end] of detail.x) place(post, null, start, end, "party");
  for (const s of steps) s.items.sort(newest);
  other.sort(newest);
  let top = 0;
  steps.forEach((s, i) => { if (s.items.length) top = i; });
  // the post held now: the highest step with a current one
  let held = null;
  for (let i = steps.length - 1; i > 0 && !held; i--) held = steps[i].items.find((e) => e.current) ?? null;
  return { steps, top, now: held, other };
}

const DAY = 24 * 60 * 60 * 1000;
const COALITION = ["2010-05-06", "2015-05-07"];
// A reshuffle or a new session can leave a few days with nothing recorded: a gap this short is not drawn as a drop back to the backbenches.
const BLIP = 45 * DAY;
// Parliament is dissolved for some weeks before a general election, so a gap this short between two spells is not time away from the Commons.
const DISSOLVED = 120 * DAY;

// every general election since the longest-serving MP first sat; a test fails if the career data shows one that is missing here
export const GENERAL_ELECTIONS = ["1970-06-18", "1974-02-28", "1974-10-10", "1979-05-03", "1983-06-09", "1987-06-11", "1992-04-09", ...Object.values(ELECTIONS).filter((d) => d > "1992-04-09")];

// Every election they stood in, oldest first: [{ at, won, seat }]. A general election counts as won if they held a seat straight afterwards; a seat that began on
// any other day was a by-election.
export function contests(detail) {
  const general = GENERAL_ELECTIONS.map(ms);
  const seats = detail.s.filter((r) => r[1]).map(([seat, a, b]) => ({ seat, a: ms(a), b: b ? ms(b) : Infinity }));
  const near = (x, y) => Math.abs(x - y) <= 3 * DAY;
  return [
    ...general.flatMap((g) => { const s = seats.find((r) => r.a <= g + 3 * DAY && r.b > g + 3 * DAY); return s ? [{ at: g, won: true, seat: s.seat }] : []; }),
    ...seats.filter((r) => !general.some((g) => near(g, r.a))).map((r) => ({ at: r.a, won: true, seat: r.seat })),
    ...detail.l.map(([seat, date]) => ({ at: ms(date), won: false, seat })),
  ].sort((a, b) => a.at - b.at);
}

// The contests behind one spell in a seat.
export function contestsFor(all, { name, start, end }) {
  return all.filter((v) => v.won && v.seat === name && v.at >= ms(start) - 3 * DAY && (!end || v.at < ms(end)));
}

// Who was in government between two moments, for the strip under the chart: [{ from, to, party }]. The coalition is its own stretch, so a Liberal Democrat
// minister of those years does not appear under another party's name. A change of party in office starts on polling day.
export function inPower(from, to) {
  const polls = GENERAL_ELECTIONS.map(ms);
  const when = (y) => {
    const t = Date.UTC(Math.floor(y), Math.round((y % 1) * 12), 1);
    return polls.find((p) => Math.abs(p - t) < 40 * DAY) ?? t;
  };
  const runs = [];
  const add = (party, at) => { if (runs[runs.length - 1]?.party !== party) runs.push({ party, at }); };
  for (const g of GOVERNMENTS) {
    const at = when(g.from);
    if (at === ms(COALITION[0])) {
      add("Coalition", at);
      add(g.party, ms(COALITION[1]));
    } else if (at > ms(COALITION[0]) && at < ms(COALITION[1])) continue;
    else add(g.party, at);
  }
  return runs.map((r, i) => ({ party: r.party, from: Math.max(from, r.at), to: Math.min(to, runs[i + 1]?.at ?? to) })).filter((r) => r.to > r.from);
}

// The same record as a line through time, for the chart: how high they were in each stretch since they first sat in the Commons, and the elections along the way.
// { from, to, spells: [{ from, to, rank, side, titles }], chapters: [{ …the same, and seat and party }], votes: [{ at, won, seat }] }; rank is null for time out of the Commons with no post.
// Null if they never sat.
export function careerPath(detail, now = Date.now()) {
  const sat = (detail.h.length ? detail.h : mergeSeats(detail.s).map((s) => [s.start, s.end]))
    .filter((s) => s[0])
    .map(([a, b]) => [ms(a), b ? ms(b) : now])
    .sort((a, b) => a[0] - b[0])
    .reduce((out, [a, b]) => {
      const last = out[out.length - 1];
      if (last && a - last[1] <= DISSOLVED) last[1] = Math.max(last[1], b);
      else out.push([a, b]);
      return out;
    }, []);
  if (!sat.length) return null;
  const from = sat[0][0];
  const posts = climb(detail, now).steps.flatMap((step, rank) => (rank ? step.items.map((e) => ({ title: e.title, side: e.side, rank, a: ms(e.start), b: e.end ? ms(e.end) : now })) : []));
  const marks = [...new Set([from, now, ...sat.flat(), ...posts.flatMap((p) => [p.a, p.b])])].filter((t) => t >= from && t <= now).sort((a, b) => a - b);

  // the seats and parties have their own boundaries, so a chapter can say which they held at the time
  const places = detail.s.filter((r) => r[1]).map(([name, a, b]) => ({ name, a: ms(a), b: b ? ms(b) : now }));
  const moves = (detail.p ?? []).filter((r) => r[1]).map((r) => ms(r[1]));
  const cuts = [...new Set([...marks, ...moves, ...places.flatMap((r) => [r.a, r.b])])].filter((t) => t >= from && t <= now).sort((a, b) => a - b);
  const parts = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const [a, b] = [cuts[i], cuts[i + 1]];
    const mid = (a + b) / 2;
    const held = posts.filter((p) => p.a <= mid && mid < p.b);
    // the highest post held then; a government or shadow post is named ahead of a party one on the same step
    held.sort((x, y) => y.rank - x.rank || Number(x.side === "party") - Number(y.side === "party"));
    const rank = held.length ? held[0].rank : sat.some(([x, y]) => x <= mid && mid < y) ? 0 : null;
    const seat = places.find((r) => r.a <= mid && mid < r.b)?.name ?? null;
    parts.push({ from: a, to: b, rank, side: held[0]?.side ?? null, titles: [...new Set(held.map((p) => p.title))], seat, party: partyAt(detail.p, mid) });
  }
  // A few weeks with no post recorded between two posts is not drawn as a drop to the backbenches: a reshuffle, or the dissolution before a general election.
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].rank !== 0 || !(parts[i - 1]?.rank > 0)) continue;
    let j = i;
    while (parts[j + 1]?.rank === 0) j++;
    const gap = parts[j].to - parts[i].from;
    const election = parts.slice(i, j + 1).some((x) => !x.seat);
    if (parts[j + 1]?.rank > 0 && gap < (election ? DISSOLVED : BLIP)) {
      // up to polling day the gap reads as the post before it, and from polling day as the post that follows
      const poll = election ? GENERAL_ELECTIONS.map(ms).find((g) => g >= parts[i].from && g < parts[j].to) : undefined;
      for (let k = i; k <= j; k++) {
        const { rank, side, titles } = poll !== undefined && parts[k].from >= poll ? parts[j + 1] : parts[i - 1];
        Object.assign(parts[k], { rank, side, titles });
      }
    }
    i = j;
  }
  // the weeks of a dissolution stay with the seat they held going into it, so a new seat starts on polling day
  for (let i = 1; i < parts.length; i++) {
    if (!parts[i].seat && parts[i].rank !== null && parts[i].to - parts[i].from < DISSOLVED) parts[i].seat = parts[i - 1].seat;
  }
  // Chapters: one for each stretch in which their posts, seat and party stayed the same.
  const chapters = [];
  for (const part of parts) {
    const last = chapters[chapters.length - 1];
    const same = last && last.rank === part.rank && last.side === part.side && last.seat === part.seat && last.party === part.party && last.titles.join("|") === part.titles.join("|");
    if (same) last.to = part.to;
    else chapters.push({ ...part });
  }
  // The line: chapters on the same step and the same side run together.
  const spells = [];
  for (const c of chapters) {
    const last = spells[spells.length - 1];
    if (last && last.rank === c.rank && last.side === c.side) {
      last.to = c.to;
      last.titles = [...new Set([...last.titles, ...c.titles])];
    } else spells.push({ from: c.from, to: c.to, rank: c.rank, side: c.side, titles: c.titles });
  }

  const votes = contests(detail).filter((v) => v.at >= from - 3 * DAY && v.at <= now);
  return { from, to: now, spells, chapters, votes };
}
