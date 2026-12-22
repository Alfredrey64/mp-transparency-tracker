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
  door: 98, // how far down the two doors from the Chamber into the lobbies are
  tellersAt: 366,
};

const CORRIDOR = 382;
const AYES = 312, NOES = 240; // made up, and the same as the result shown on the next stage

const seats = (cols, rows) => rows.flatMap((y) => cols.map((x) => ({ x, y })));
const ROWS = [136, 160, 184, 208, 232, 256];
const BENCH = { g: seats([314, 332, 350, 368], ROWS), o: seats([432, 450, 468, 486], ROWS).slice(0, 20) };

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

// Stage one: the few in the debate are on the benches, everyone else is somewhere else in the building until the bells ring.
function summoned() {
  const people = [];
  let away = 0;
  for (const side of ["g", "o"]) {
    BENCH[side].forEach((seat, i) => {
      const id = `${side}${i}`;
      if (i % 5 === 1) { people.push({ id, side, frames: [{ t: 0, x: seat.x, y: seat.y }] }); return; }
      const n = away++;
      // government MPs wait on the left of the building, opposition MPs on the right; two rooms each
      const room = PLAN.rooms[(side === "g" ? 0 : 2) + (n % 2)];
      const k = Math.floor(n / 2) % 12;
      const at = [room.x + 20 + (k % 3) * 28, room.y + 40 + Math.floor(k / 3) * 24];
      const gap = side === "g" ? 204 : 596;
      const points = [at, [gap, at[1]], [gap, CORRIDOR], [400, CORRIDOR], [400, 320], [aisle(side), 290], [aisle(side), seat.y], [seat.x, seat.y]];
      people.push({ id, side, away: true, frames: walk(4 + ((n * 7) % 23) / 10, 125, points) });
    });
  }
  const tellers = [388, 396, 404, 412].map((x, i) => ({ id: `t${i}`, side: "t", frames: walk(10 + i * 0.15, 60, [[400 + (i - 1.5) * 16, 112], [400 + (i - 1.5) * 26, 290]]) }));
  return [...people, ...tellers];
}

// Stage two: out of the Chamber by the door on their side, down the lobby past the tellers, and away. One member is too late.
function voting() {
  const people = [];
  for (const side of ["g", "o"]) {
    const x = side === "g" ? 250 : 550, door = side === "g" ? 300 : 500, every = side === "g" ? 0.22 : 0.26;
    BENCH[side].forEach((seat, i) => {
      const lane = x + (i % 2 ? 11 : -11);
      const points = [[seat.x, seat.y], [aisle(side), seat.y], [aisle(side), PLAN.door], [door, PLAN.door], [lane, PLAN.door], [lane, 394], [lane, 420]];
      people.push({ id: `${side}${i}`, side, voter: true, frames: walk(0.9 + i * every, 124, points) });
    });
  }
  const posts = [[226, -1], [274, -1], [526, 1], [574, 1]];
  const tellers = posts.map(([px], i) => ({ id: `t${i}`, side: "t", frames: walk(0.2, 140, [[400 + (i - 1.5) * 26, 290], [400, 320], [400, CORRIDOR], [px, CORRIDOR], [px, PLAN.tellersAt]]) }));
  const late = { id: "late", side: "g", late: true, frames: walk(7.2, 150, [[148, 130], [204, 130], [204, CORRIDOR], [400, CORRIDOR], [400, 320], [378, 290], [378, PLAN.door], [314, PLAN.door]]) };
  return [...people, ...tellers, late];
}

export const STAGES = {
  bells: {
    first: 1, end: 12.5, people: summoned(),
    steps: [
      { at: 0, say: "The Speaker calls “Clear the lobby!”", cam: { x: 400, y: 165, zoom: 1.27 } },
      { at: 2.2, say: "Bells ring across Parliament", cam: null },
      { at: 4, say: "MPs elsewhere hurry to the Chamber", cam: null },
      { at: 10, say: "Two minutes on: asked again, tellers named", cam: { x: 400, y: 200, zoom: 1.27 } },
    ],
    clock: (t) => Math.min(2, Math.floor(t / 4.8)),
  },
  lobbies: {
    first: 5, end: 13.8, people: voting(),
    steps: [
      { at: 0, say: "Ayes go one way, Noes the other", cam: { x: 400, y: 170, zoom: 1.22 } },
      { at: 4, say: "Names are recorded and MPs counted", cam: null },
      { at: 11.2, say: "The doors are locked. Too late, no vote", cam: { x: 390, y: 150, zoom: 1.27 } },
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
