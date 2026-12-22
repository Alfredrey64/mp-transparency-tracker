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

// The stairs up to the Speaker's chair, on the government side of it.
export const STAIR = 0.28;
export const STAIRS = [0, 1, 2, 3, 4].map((i) => ({ x: -1.95 + i * STAIR, top: Math.round((i + 1) * 0.38 * 100) / 100 }));

// The procession before prayers: the Speaker and the Serjeant at Arms with the Mace, stage by stage. The Serjeant leads, on the bench side, and the Speaker follows on the
// Table side, so their paths never cross. Both come up beside the Table, never through it; the Serjeant stands aside, and the Speaker goes past and climbs the stairs a step
// at a time. `leg` is how long, in seconds, the walk into each stage takes.
const SERJEANT_END = { x: -1.85, y: 0, z: 11.4 };
const PROCESSION = [
  { speaker: { x: 0.15, y: 0, z: 6.6 }, serjeant: { x: -0.6, y: 0, z: 7.8 }, leg: 0.3 },
  { speaker: { x: -0.95, y: 0, z: 8.3 }, serjeant: { x: -1.6, y: 0, z: 9.7 }, leg: 1.5 },
  { speaker: { x: -1.12, y: 0, z: 12.6 }, serjeant: SERJEANT_END, leg: 1.4 },
  { speaker: { x: -2.15, y: 0, z: 15.4 }, serjeant: SERJEANT_END, leg: 1.3 },
  ...STAIRS.map((s) => ({ speaker: { x: s.x + STAIR / 2, y: s.top, z: 15.45 }, serjeant: SERJEANT_END, leg: 0.45 })),
  { speaker: CHAIR, serjeant: SERJEANT_END, leg: 0.6 },
];
export const SEATED_AT = PROCESSION.length - 1; // the stage at which the Speaker is in the chair

// Where the camera points, like the coverage on television: `zoom` times closer, centred on a spot in the room.
const look = (x, y, z, zoom) => { const [fx, fy] = project(x, y, z); return { x: fx, y: fy, zoom }; };
const ON_SPEAKER = look(0, 2.9, 15.6, 1.75);
const ON_BOXES = look(0, 1.2, 10.4, 1.55);
const onSeat = (id, zoom) => { const s = byId.get(id); return look(s.x * 0.85, s.y + 1.1, s.z, zoom); };

// One moment at one stage. `up` are standing where they sit; `at` moves someone (standing) to another spot; `gone` are out of the room; `ring` are picked out; `noise` are shouting;
// `focus`, when set, are the only MPs left bright; `cam` is where the camera points; `walkers` are the people in the procession.
export function scene(key, beat) {
  const s = { up: new Set(), at: new Map(), gone: new Set(), ring: new Set(), noise: new Set(), focus: null, cam: null, speakerUp: false, speakerArm: false, speakerAt: CHAIR, walkers: null, mace: true, tellers: 0, actors: {}, note: null, off: false };
  const actor = (name, id) => { s.actors[name] = id; };
  const toBox = (id) => s.at.set(id, BOX[byId.get(id).side]);
  const rise = () => { s.speakerUp = true; s.speakerArm = true; };

  if (key === "prayers") {
    const i = Math.min(beat, SEATED_AT);
    const { speaker, serjeant, leg } = PROCESSION[i];
    s.speakerAt = speaker;
    s.speakerUp = true;
    s.walkers = { speaker, serjeant, leg, climbing: i >= 4 && i < SEATED_AT, arrived: i >= SEATED_AT };
    s.mace = i >= SEATED_AT;
    s.off = beat > SEATED_AT;
    if (i >= 3) s.cam = look(-0.8, 1.9, 15.5, 1.9);
  } else if (key === "number") {
    actor("mp", "o1-4"); actor("minister", "g0-4");
    if (beat === 1) { toBox("g0-4"); s.cam = ON_BOXES; } else { s.up.add("o1-4"); s.cam = onSeat("o1-4", 1.4); }
  } else if (key === "bobbing") {
    const bob = SEATS.filter((p, n) => pick(n, beat === 3 ? 0.22 : 0.3));
    if (beat === 1 || beat === 3) { for (const p of bob) s.up.add(p.id); s.focus = s.up; }
    if (beat >= 4) { s.up.add("o1-3"); s.ring.add("o1-3"); s.focus = new Set(["o1-3"]); s.cam = onSeat("o1-3", 1.45); s.note = { id: "o1-3", text: "Called to speak" }; }
  } else if (key === "pmqs") {
    actor("loto", "o0-4"); actor("pm", "g0-4");
    toBox(beat % 2 ? "g0-4" : "o0-4");
    s.cam = ON_BOXES;
  } else if (key === "urgent") {
    actor("mp", "o2-6"); actor("minister", "g0-5");
    if (beat === 1) { toBox("g0-5"); s.cam = ON_BOXES; } else { s.up.add("o2-6"); s.cam = onSeat("o2-6", 1.45); }
  } else if (key === "point") {
    actor("mp", "o2-3");
    if (beat === 0) { s.up.add("o2-3"); s.cam = onSeat("o2-3", 1.4); } else { rise(); s.cam = ON_SPEAKER; }
  } else if (key === "friend") {
    actor("mp", "g1-4");
    s.up.add("g1-4");
    s.ring.add(beat >= 1 ? "o1-6" : "g2-6");
    s.cam = look(0, 1.6, 10.5, 1.22);
  } else if (key === "order") {
    if (beat === 0) SEATS.forEach((p, n) => { if (pick(n, 0.6)) s.noise.add(p.id); });
    else { rise(); s.cam = ON_SPEAKER; }
  } else if (key === "voice") {
    for (const p of SEATS) if ((beat === 0 && p.side === "g") || beat === 1) s.noise.add(p.id);
    if (beat >= 2) { rise(); s.cam = { ...ON_SPEAKER, zoom: 1.45 }; }
  } else if (key === "result") {
    s.tellers = beat >= 1 ? 4 : 0;
    if (beat >= 1) s.cam = look(0, 1.45, 9.4, 1.1);
    if (beat >= 2) s.speakerUp = true;
  } else if (key === "adjourn") {
    actor("mp", "o1-5"); actor("minister", "g0-5");
    const stay = new Set(["o1-5", "g0-5", "g1-6", "o3-2", "g2-1", "o0-8"]);
    for (const p of SEATS) if (!stay.has(p.id)) s.gone.add(p.id);
    if (beat >= 1) { s.up.add("o1-5"); s.cam = onSeat("o1-5", 1.4); }
    else { s.speakerUp = true; s.cam = { ...ON_SPEAKER, zoom: 1.45 }; }
  }
  return s;
}

// How the picture is moved and scaled for the camera. `frame` is the part of the drawing on show ({ x, w }); the view never strays outside it.
export function camera(cam, frame) {
  if (!cam) return { zoom: 1, x: 0, y: 0 };
  const within = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const fx = within(cam.x, frame.x + frame.w / (2 * cam.zoom), frame.x + frame.w - frame.w / (2 * cam.zoom));
  const fy = within(cam.y, VIEW.h / (2 * cam.zoom), VIEW.h - VIEW.h / (2 * cam.zoom));
  return { zoom: cam.zoom, x: frame.x + frame.w / 2 - fx * cam.zoom, y: VIEW.h / 2 - fy * cam.zoom };
}

// Where someone is now: in their seat, standing at another spot, or gone out through the doorway on their side.
export const DOOR_Z = [9, 10.8];
export function placeOf(seat, s) {
  if (s.gone.has(seat.id)) return { x: seat.side === "g" ? -6.1 : 6.1, y: 0, z: DOOR_Z[0] + 0.4 + (seat.row % 4) * 0.33, gone: true };
  return s.at.get(seat.id) ?? seat;
}

export const tellerSpot = (i) => ({ x: TELLER_X[i], y: 0, z: 8.1 });

// The point a speech bubble hangs from: just above the speaker's head. The two "side" names, with a number, are places over the benches for shouts.
const SHOUTS = { govside: [-3.4, 2.6, 9.4], govside2: [-3.8, 3.1, 13], oppside: [3.4, 2.6, 9.4], oppside2: [3.8, 3.1, 13] };
export function anchor(who, s) {
  if (who === "speaker") return project(s.speakerAt.x, s.speakerAt.y + (s.speakerUp ? 1.75 : 1.3), s.speakerAt.z);
  if (SHOUTS[who]) return project(...SHOUTS[who]);
  const seat = byId.get(s.actors[who] ?? who);
  if (!seat) return project(0, 2, 10);
  const p = placeOf(seat, s);
  const standing = s.at.has(seat.id) || s.up.has(seat.id);
  return project(p.x, p.y + (standing ? 1.55 : 1.05), p.z);
}
