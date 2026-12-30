// How high an MP has climbed: every post Parliament records, sorted onto six steps. The sorting goes by the post's title, so a new appointment lands on its step by itself. A title
// that fits none (a party chair, a Deputy Speaker, a special envoy) is kept apart and listed, never guessed onto a step.
import { duration, mergeSeats, monthYear } from "./careerTimeline";

export const STEPS = [
  { key: "mp", label: "Backbencher", colour: "#3563E9", about: "Every MP starts here" },
  { key: "whip", label: "Whip", colour: "#0E9AA7", about: "Keeps their party's MPs voting together" },
  { key: "junior", label: "Junior post", colour: "#1F9D55", about: "Junior minister, shadow minister or party spokesperson" },
  { key: "state", label: "Minister of state", colour: "#C98A00", about: "Senior minister below the Cabinet" },
  { key: "cabinet", label: "Cabinet level", colour: "#E0591F", about: "At the Cabinet or Shadow Cabinet table" },
  { key: "leader", label: "Leader", colour: "#C02C6E", about: "Led a party, or was Prime Minister" },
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
  const entry = (title, sub, start, end, side) => ({ title, sub: sub || null, side, start, current: !end, when: `${monthYear(start)} to ${end ? monthYear(end) : "now"}`, length: duration(start, end, now) });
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
