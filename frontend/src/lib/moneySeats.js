// The seats of the Commons as dots in a half-ring, for the picture at the top of the What MPs cost and earn page (components/story/MoneyArt.jsx). Pure, so it is tested without a screen.

const CX = 320;
const CY = 322;
const R_OUT = 308;
const R_IN = 112;
const ROWS = 14;


// `count` seats in `ROWS` half-circle rows, more seats in the longer outer rows, sorted from the left of the picture to the right.
export function layoutSeats(count) {
  const radii = Array.from({ length: ROWS }, (_, i) => R_IN + (i * (R_OUT - R_IN)) / (ROWS - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.floor((count * r) / sum));
  let left = count - counts.reduce((a, b) => a + b, 0);
  for (let i = counts.length - 1; left > 0; i = (i - 1 + counts.length) % counts.length, left -= 1) counts[i] += 1;
  const seats = [];
  radii.forEach((r, i) => {
    for (let j = 0; j < counts[i]; j += 1) {
      const a = Math.PI - (counts[i] === 1 ? Math.PI / 2 : (j * Math.PI) / (counts[i] - 1));
      seats.push({ x: CX + r * Math.cos(a), y: CY - r * Math.sin(a), a, r });
    }
  });
  return seats.sort((p, q) => q.a - p.a || p.r - q.r);
}

// Labour (Co-op) MPs are counted with Labour, as in secondJobs.js.
const partyOf = (p) => (/^Labour \(Co-op\)$/i.test(String(p ?? "")) ? "Labour" : p);

// Hands the seats, left to right, to each group in turn. Within a group, `lit` seats are chosen at even gaps (so exactly `lit` of them, none bunched together). If `members` (the MPs
// with outside pay, biggest total first) are given, each lit seat is handed the next one from its own party, so the bright seats name real people: the seat's position in the party's
// block is not their seat in the chamber, only which party it belongs to. A party outside the listed groups (or the Speaker) goes to the "Others" group.
export function assignSeats(seats, groups, members = []) {
  const others = groups.findIndex((g) => g.full === "Other parties and the Speaker");
  const queues = groups.map(() => []);
  for (const m of members) {
    const gi = groups.findIndex((g) => g.full === partyOf(m.party));
    const into = gi >= 0 ? gi : others;
    if (into >= 0) queues[into].push(m);
  }
  let at = 0;
  const out = [];
  groups.forEach((g, gi) => {
    for (let j = 0; j < g.seats && at < seats.length; j += 1, at += 1) {
      const lit = Math.floor(((j + 1) * g.lit) / g.seats) > Math.floor((j * g.lit) / g.seats);
      out.push({ ...seats[at], g: gi, lit, member: lit ? queues[gi].shift() ?? null : null });
    }
  });
  return out;
}

// Left to right across the picture, roughly from the government benches to the opposition's. A party not listed goes in the middle.
const ORDER = ["Labour", "Green Party", "Plaid Cymru", "Scottish National Party", "Liberal Democrat", "Independent", "Sinn Féin", "Democratic Unionist Party", "Reform UK", "Conservative"];
const SHORT = { "Scottish National Party": "SNP", "Democratic Unionist Party": "DUP", "Liberal Democrat": "Lib Dem", "Green Party": "Green" };
const colourOf = (c) => (c ? (c.startsWith("#") ? c : `#${c}`) : "#8A8F98");

export function partyGroups(byParty, mps, anyOutside) {
  const rows = [...byParty].sort((a, b) => ORDER.indexOf(a.party) - ORDER.indexOf(b.party));
  const groups = rows.map((p) => ({ label: SHORT[p.party] ?? p.party, full: p.party, colour: colourOf(p.colour), seats: p.mps, lit: p.withOutside }));
  const seated = groups.reduce((a, g) => a + g.seats, 0);
  const lit = groups.reduce((a, g) => a + g.lit, 0);
  if (mps > seated) groups.splice(Math.max(0, groups.length - 1), 0, { label: "Others", full: "Other parties and the Speaker", colour: "#8A8F98", seats: mps - seated, lit: Math.max(0, anyOutside - lit) });
  return groups;
}

