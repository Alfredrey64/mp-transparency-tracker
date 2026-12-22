// The vote on "Watching Parliament, decoded", seen from above: who walks where, and when. No drawing here, so the walking can be tested.
// The Speaker's chair is at the top, as it is at the far end of the Chamber picture, so the government is on the left. The Aye lobby is on the Speaker's right (the left here)
// and the No lobby on the other side. It is a simplified plan, not to scale, and the numbers counted are made up.

export const PLAN = {
  chamber: { x: 300, y: 74, w: 200, h: 266 },
  lobbies: [{ key: "aye", x: 212, y: 74, w: 76, h: 278 }, { key: "no", x: 512, y: 74, w: 76, h: 278 }],
  rooms: [
    { key: "offices", name: "Offices", x: 100, y: 74, w: 96, h: 128 }, { key: "meetings", name: "Meetings", x: 100, y: 214, w: 96, h: 128 },
    { key: "committees", name: "Committees", x: 604, y: 74, w: 96, h: 128 }, { key: "elsewhere", name: "Elsewhere", x: 604, y: 214, w: 96, h: 128 },
  ],
  chair: { x: 400, y: 98 },
  table: { x: 389, y: 132, w: 22, h: 120 },
  // The benches, as strips either side of the two aisles that run up beside the Table. The aisles are wide enough to walk without stepping on anyone seated.
  benches: { g: [303, 320, 337, 354], o: [432, 449, 466, 483], w: 14, y: 128, h: 136 },
  door: 98, // how far down the two doors from the Chamber into the lobbies are
  tellersAt: 366,
};

const CORRIDOR = 382;
const TELLER_LINE = 294; // where the four tellers stand, in front of the Table
const TELLER_STOPS = [362, 387, 413, 438];
const AYES = 312, NOES = 240; // made up, and the same as the result shown on the next stage

const seats = (cols, rows) => rows.flatMap((y) => cols.map((x) => ({ x, y })));
const ROWS = [136, 160, 184, 208, 232, 256];
const BENCH = { g: seats(PLAN.benches.g.map((x) => x + 7), ROWS), o: seats(PLAN.benches.o.map((x) => x + 7), ROWS).slice(0, 20) };
// How many places a seat is from its side's aisle: nobody has to get past a neighbour if the far seats fill first and the near ones empty first.
const fromAisle = (side, i) => (side === "g" ? 3 - (i % 4) : i % 4);
// The few already in the debate sit at the far side of the benches, where nobody has to walk past them.
const inTheDebate = (side, i) => fromAisle(side, i) === 3 && [0, 1, 3, 4].includes(Math.floor(i / 4));

// Where someone is at a time: straight lines between the points of their walk.
export function where(frames, t) {
  if (t <= frames[0].t) return { x: frames[0].x, y: frames[0].y, moving: false };
  for (let i = 1; i < frames.length; i += 1) {
    const a = frames[i - 1], b = frames[i];
    if (t < b.t) {
      const k = (t - a.t) / (b.t - a.t);
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, moving: a.x !== b.x || a.y !== b.y };
    }
  }
  const last = frames[frames.length - 1];
  return { x: last.x, y: last.y, moving: false };
}

// A walk at a steady pace through a list of points, setting off at `start`.
function walk(start, pace, points) {
  const frames = [{ t: start, x: points[0][0], y: points[0][1] }];
  for (let i = 1; i < points.length; i += 1) {
    const [x, y] = points[i], p = frames[i - 1];
    frames.push({ t: p.t + Math.hypot(x - p.x, y - p.y) / pace, x, y });
  }
  return frames;
}

const aisle = (side) => (side === "g" ? 378 : 422);

// How long a walk through these points is.
const length = (points) => points.slice(1).reduce((n, [x, y], i) => n + Math.hypot(x - points[i][0], y - points[i][1]), 0);

// Stage one: the few in the debate are on the benches, everyone else is somewhere else in the building until the bells ring.
function summoned() {
  const people = [];
  let away = 0;
  for (const side of ["g", "o"]) {
    BENCH[side].forEach((seat, i) => {
      const id = `${side}${i}`;
      if (inTheDebate(side, i)) { people.push({ id, side, frames: [{ t: 0, x: seat.x, y: seat.y }] }); return; }
      const n = away++;
      // government MPs wait on the left of the building, opposition MPs on the right; two rooms each
      const room = PLAN.rooms[(side === "g" ? 0 : 2) + (n % 2)];
      const k = Math.floor(n / 2) % 12;
      const at = [room.x + 20 + (k % 3) * 28, room.y + 40 + Math.floor(k / 3) * 24];
      const gap = side === "g" ? 204 : 596;
      const way = side === "g" ? 389 : 411; // each side keeps to its own half of the doorway
      const points = [at, [gap, at[1]], [gap, CORRIDOR], [way, CORRIDOR], [way, 320], [aisle(side), 290], [aisle(side), seat.y], [seat.x, seat.y]];
      // set off soon after the bells, and arrive in the order that fills each row from its far end
      const start = 4 + ((n * 7) % 9) / 10;
      const arrive = 8.3 + (3 - fromAisle(side, i)) * 0.55 + ((n * 3) % 5) / 20;
      people.push({ id, side, away: true, frames: walk(start, length(points) / (arrive - start), points) });
    });
  }
  // The four tellers are named once the MPs are back: they come from the Chair end, down the two aisles, and line up in front of the Table.
  const tellers = [[378, 118], [378, 104], [422, 104], [422, 118]].map(([x, y], i) => ({
    id: `t${i}`, side: "t", from: 10, frames: walk(10.2, 110, [[x, y], [x, 282], [TELLER_STOPS[i], TELLER_LINE]]),
  }));
  return [...people, ...tellers];
}

// Stage two: out of the Chamber by the door on their side, down the lobby past the tellers, and away. One member is too late.
function voting() {
  const people = [];
  for (const side of ["g", "o"]) {
    const x = side === "g" ? 250 : 550, door = side === "g" ? 300 : 500, every = side === "g" ? 0.22 : 0.26;
    // those nearest the aisle leave first, so nobody pushes past a neighbour
    const order = BENCH[side].map((_, i) => i).sort((a, b) => fromAisle(side, a) - fromAisle(side, b) || a - b);
    order.forEach((i, n) => {
      const seat = BENCH[side][i];
      const lane = x + (i % 2 ? 11 : -11);
      const points = [[seat.x, seat.y], [aisle(side), seat.y], [aisle(side), PLAN.door], [door, PLAN.door], [lane, PLAN.door], [lane, 394], [lane, 420]];
      people.push({ id: `${side}${i}`, side, voter: true, frames: walk(0.9 + n * every, 124, points) });
    });
  }
  const posts = [[226, -1], [274, -1], [526, 1], [574, 1]];
  const tellers = posts.map(([px], i) => ({ id: `t${i}`, side: "t", frames: walk(0.2, 140, [[TELLER_STOPS[i], TELLER_LINE], [400, 320], [400, CORRIDOR], [px, CORRIDOR], [px, PLAN.tellersAt]]) }));
  const late = { id: "late", side: "g", late: true, frames: walk(7.2, 150, [[148, 130], [204, 130], [204, CORRIDOR], [400, CORRIDOR], [400, 320], [378, 290], [378, PLAN.door], [314, PLAN.door]]) };
  return [...people, ...tellers, late];
}

// `cam` is how close the camera is and what it keeps in the middle across the picture; the top of the Chamber stays where it is, so the step above never covers a room.
export const STAGES = {
  bells: {
    first: 1, end: 12.5, people: summoned(),
    steps: [
      { at: 0, say: "“Clear the lobby!”: a count is coming", cam: { x: 400, zoom: 1.1 } },
      { at: 2.2, say: "Bells ring across Parliament", cam: null },
      { at: 4, say: "MPs hurry in from elsewhere", cam: null },
      { at: 10, say: "Asked again, then four tellers named", cam: { x: 400, zoom: 1.1 } },
    ],
    clock: (t) => Math.min(2, Math.floor(t / 4.8)),
  },
  lobbies: {
    first: 5, end: 13.8, people: voting(),
    steps: [
      { at: 0, say: "Voting: MPs walk through a lobby", cam: { x: 400, zoom: 1.1 } },
      { at: 4, say: "Names scanned, heads counted", cam: null },
      { at: 11.2, say: "Doors locked: too late, no vote", cam: { x: 330, zoom: 1.1 } },
    ],
    clock: (t) => Math.min(8, 2 + Math.floor(t / 1.75)),
  },
};
export const TOTAL_STEPS = STAGES.bells.steps.length + STAGES.lobbies.steps.length;
export const LOCKED_AT = STAGES.lobbies.steps[2].at;

export const stepAt = (stage, t) => STAGES[stage].steps.reduce((n, s, i) => (t >= s.at ? i : n), 0);

// How many of each side have passed the tellers, scaled to the made-up result.
export function counted(t, totals = { ayes: AYES, noes: NOES }) {
  const passed = (side) => STAGES.lobbies.people.filter((p) => p.voter && p.side === side && where(p.frames, t).y >= PLAN.tellersAt).length;
  return { aye: Math.round((passed("g") / BENCH.g.length) * totals.ayes), no: Math.round((passed("o") / BENCH.o.length) * totals.noes) };
}
