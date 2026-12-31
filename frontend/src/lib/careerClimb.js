// How high an MP has climbed: every post Parliament records, sorted onto six ranks. The sorting goes by the post's title, so a new appointment lands on its step by itself. A title
// that fits none (a party chair, a Deputy Speaker, a special envoy) is kept apart and listed, never guessed onto a step.
import { duration, mergeSeats, monthYear, ms } from "./careerTimeline";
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
  const entry = (title, sub, start, end, side) => ({ title, sub: sub || null, side, start, end: end || null, current: !end, when: `${monthYear(start)} to ${end ? monthYear(end) : "now"}`, length: duration(start, end, now) });
  const place = (title, sub, start, end, side) => {
    if (!start) return;
    const at = stepFor(title, side);
    (at === null ? other : steps[at].items).push(entry(title, sub, start, end, side));
  };
  for (const seat of mergeSeats(detail.s)) steps[0].items.push(entry(`MP for ${seat.name}`, null, seat.start, seat.end, "seat"));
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
// A reshuffle or a new session can leave a few days with nothing recorded: a gap this short is not drawn as a drop back to the backbenches.
const BLIP = 45 * DAY;
// Parliament is dissolved for some weeks before a general election, so a gap this short between two spells is not time away from the Commons.
const DISSOLVED = 120 * DAY;

// every general election since the longest-serving MP first sat; a test fails if the career data shows one that is missing here
export const GENERAL_ELECTIONS = ["1970-06-18", "1974-02-28", "1974-10-10", "1979-05-03", "1983-06-09", "1987-06-11", "1992-04-09", ...Object.values(ELECTIONS).filter((d) => d > "1992-04-09")];

// The same record as a line through time, for the chart: how high they were in each stretch since they first sat in the Commons, and the elections along the way.
// { from, to, spells: [{ from, to, rank, side, titles }], votes: [{ at, won, seat }] }; rank is null for time out of the Commons with no post. Null if they never sat.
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

  const spells = [];
  for (let i = 0; i + 1 < marks.length; i++) {
    const [a, b] = [marks[i], marks[i + 1]];
    const mid = (a + b) / 2;
    const held = posts.filter((p) => p.a <= mid && mid < p.b);
    // the highest post held then; a government or shadow post is named ahead of a party one on the same step
    held.sort((x, y) => y.rank - x.rank || Number(x.side === "party") - Number(y.side === "party"));
    const rank = held.length ? held[0].rank : sat.some(([x, y]) => x <= mid && mid < y) ? 0 : null;
    const titles = held.filter((p) => p.rank === rank).map((p) => p.title);
    spells.push({ from: a, to: b, rank, side: held[0]?.side ?? null, titles });
  }
  const joined = [];
  spells.forEach((s, i) => {
    const last = joined[joined.length - 1];
    const blip = !s.rank && s.to - s.from < BLIP && last?.rank > 0 && spells[i + 1]?.rank > 0;
    if (last && (blip || (last.rank === s.rank && last.side === s.side))) {
      last.to = s.to;
      last.titles = [...new Set([...last.titles, ...s.titles])];
    } else joined.push({ ...s });
  });

  // a general election counts as won if they held a seat straight afterwards; a seat that began on any other day was a by-election
  const general = GENERAL_ELECTIONS.map(ms);
  const seats = detail.s.filter((r) => r[1]).map(([seat, a, b]) => ({ seat, a: ms(a), b: b ? ms(b) : Infinity }));
  const near = (x, y) => Math.abs(x - y) <= 3 * DAY;
  const votes = [
    ...general.flatMap((g) => { const s = seats.find((r) => r.a <= g + 3 * DAY && r.b > g + 3 * DAY); return s ? [{ at: g, won: true, seat: s.seat }] : []; }),
    ...seats.filter((r) => !general.some((g) => near(g, r.a))).map((r) => ({ at: r.a, won: true, seat: r.seat })),
    ...detail.l.map(([seat, date]) => ({ at: ms(date), won: false, seat })),
  ].filter((v) => v.at >= from - 3 * DAY && v.at <= now).sort((a, b) => a.at - b.at);
  return { from, to: now, spells: joined, votes };
}
