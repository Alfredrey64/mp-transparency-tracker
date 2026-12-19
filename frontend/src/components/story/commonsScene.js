// Where everyone is in the picture of the Commons on "Watching Parliament, decoded", for one moment and one stage of it. No drawing here: just positions, so it can be tested.
// The chamber is measured in metres-ish from a camera at the near end, five up, looking towards the Speaker's chair: x is left (negative) to right, y is height and z is distance.
// The Speaker faces the camera, so the government side (on the Speaker's right) is on the left of the picture.

export const VIEW = { w: 800, h: 440 };
const F = 477, HORIZON = 20, CAMERA = 5;

export function project(x, y, z) {
  return [400 + (F * x) / z, HORIZON + (F * (CAMERA - y)) / z];
}
export const scaleAt = (z) => F / z;

export const TIERS = [0, 1, 2, 3];
export const ROWS = [6.8, 7.6, 8.4, 9.2, 10, 11.4, 12.2, 13, 13.8, 14.6]; // the gap in the middle is the gangway
export const tierX = (k) => 2.55 + 0.85 * k;
export const tierY = (k) => 0.45 + 0.42 * k;

export const SEATS = ["g", "o"].flatMap((side) => TIERS.flatMap((k) => ROWS.map((z, j) => ({
  id: `${side}${k}-${j}`, side, tier: k, row: j, x: (side === "g" ? -1 : 1) * tierX(k), y: tierY(k), z,
}))));

const byId = new Map(SEATS.map((s) => [s.id, s]));
const BOX = { g: { x: -1.2, y: 0, z: 10.4 }, o: { x: 1.2, y: 0, z: 10.4 } };
export const CHAIR = { x: 0, y: 1.9, z: 15.6 };
const TELLER_X = [-0.95, -0.35, 0.35, 0.95];

// A steady scatter: the same seats come out every time, so the picture does not reshuffle when it is drawn again.
const pick = (n, share) => ((n * 37 + 11) % 100) < share * 100;

// One moment at one stage. `up` are standing where they sit; `at` moves someone (standing) to another spot; `gone` are out of the room; `ring` are picked out; `noise` are shouting.
export function scene(key, beat) {
  const s = { up: new Set(), at: new Map(), gone: new Set(), ring: new Set(), noise: new Set(), speakerUp: false, speakerAt: CHAIR, serjeant: null, tellers: 0, actors: {}, off: false };
  const actor = (name, id) => { s.actors[name] = id; };
  const toBox = (id) => s.at.set(id, BOX[byId.get(id).side]);

  if (key === "prayers") {
    for (const p of SEATS) if (pick(p.tier * 10 + p.row + (p.side === "g" ? 0 : 50), 0.7)) s.gone.add(p.id);
    if (beat === 0) { s.speakerAt = { x: 0, y: 0, z: 7.2 }; s.serjeant = { x: 0, y: 0, z: 8.4 }; }
    else s.off = true;
  } else if (key === "number") {
    actor("mp", "o1-4"); actor("minister", "g0-4");
    if (beat === 1) toBox("g0-4"); else s.up.add("o1-4");
  } else if (key === "bobbing") {
    const bob = SEATS.filter((p, n) => pick(n, beat === 3 ? 0.3 : 0.45));
    if (beat === 1 || beat === 3) for (const p of bob) s.up.add(p.id);
    if (beat >= 4) { s.up.add("o1-3"); s.ring.add("o1-3"); }
  } else if (key === "pmqs") {
    actor("loto", "o0-4"); actor("pm", "g0-4");
    toBox(beat % 2 ? "g0-4" : "o0-4");
  } else if (key === "urgent") {
    actor("mp", "o2-6"); actor("minister", "g0-5");
    if (beat === 1) toBox("g0-5"); else s.up.add("o2-6");
  } else if (key === "point") {
    actor("mp", "o2-3");
    if (beat === 0) s.up.add("o2-3"); else s.speakerUp = true;
  } else if (key === "friend") {
    actor("mp", "g1-4");
    s.up.add("g1-4");
    s.ring.add(beat >= 1 ? "o1-6" : "g2-6");
  } else if (key === "order") {
    if (beat === 0) SEATS.forEach((p, n) => { if (pick(n, 0.6)) s.noise.add(p.id); });
    else s.speakerUp = true;
  } else if (key === "voice") {
    for (const p of SEATS) if ((beat === 0 && p.side === "g") || beat === 1) s.noise.add(p.id);
    if (beat >= 2) s.speakerUp = true;
  } else if (key === "bells") {
    if (beat === 0) for (const p of SEATS) if (pick(p.tier * 10 + p.row + (p.side === "g" ? 0 : 50), 0.55)) s.gone.add(p.id);
    s.speakerUp = true;
  } else if (key === "lobbies") {
    if (beat >= 1) for (const p of SEATS) s.gone.add(p.id);
  } else if (key === "result") {
    s.tellers = beat >= 1 ? 4 : 0;
    if (beat >= 2) s.speakerUp = true;
  } else if (key === "adjourn") {
    actor("mp", "o1-5"); actor("minister", "g0-5");
    const stay = new Set(["o1-5", "g0-5", "g1-6", "o3-2", "g2-1", "o0-8"]);
    for (const p of SEATS) if (!stay.has(p.id)) s.gone.add(p.id);
    if (beat >= 1) s.up.add("o1-5");
    else s.speakerUp = true;
  }
  return s;
}

// Where someone is now: in their seat, standing at another spot, or walked out through the side of the picture.
export function placeOf(seat, s) {
  if (s.gone.has(seat.id)) return { x: seat.side === "g" ? -8.5 : 8.5, y: seat.y, z: seat.z, gone: true };
  return s.at.get(seat.id) ?? seat;
}

export const tellerSpot = (i) => ({ x: TELLER_X[i], y: 0, z: 8.2 });

// The point a speech bubble hangs from: just above the speaker's head.
export function anchor(who, s) {
  if (who === "speaker") return project(s.speakerAt.x, s.speakerAt.y + (s.speakerUp ? 1.75 : 1.3), s.speakerAt.z);
  if (who === "govside") return project(-3.4, 2.6, 9.4);
  if (who === "oppside") return project(3.4, 2.6, 9.4);
  const seat = byId.get(s.actors[who]);
  if (!seat) return project(0, 2, 10);
  const p = placeOf(seat, s);
  const standing = s.at.has(seat.id) || s.up.has(seat.id);
  return project(p.x, p.y + (standing ? 1.55 : 1.05), p.z);
}
