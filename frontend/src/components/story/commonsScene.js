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

// The start of the day, stage by stage. The Serjeant at Arms leads the Speaker and the Chaplain in, lays the Mace on the Table and withdraws; the Speaker and the Chaplain
// say prayers from the two sides of the Table while MPs stand facing their benches; then the Speaker walks past the Table, climbs the stairs and sits in the chair.
// Nobody walks through the Table or through anyone else. `leg` is how long, in seconds, the walk into each stage takes.
const AT_TABLE = { x: 0, y: 0, z: 8.45 };
const WITHDRAWN = { x: -0.2, y: 0, z: 5.9 };
const SIDE = { speaker: { x: -1.15, y: 0, z: 10.5 }, chaplain: { x: 1.15, y: 0, z: 10.5 } };
const OUT = { x: 1.3, y: 0, z: 6.2 };
const FOOT = { x: -2.05, y: 0, z: 15.4 };
// where the Speaker stands on the way up: the floor, then the middle of each stair
export const FLIGHT = [FOOT, ...STAIRS.map((st) => ({ x: st.x + STAIR / 2, y: st.top }))];
const PROCESSION = [
  { speaker: { x: -0.7, y: 0, z: 7 }, serjeant: { x: -0.05, y: 0, z: 7.7 }, chaplain: { x: 0.65, y: 0, z: 6.6 }, leg: 0.3 },
  { speaker: { x: -0.95, y: 0, z: 8.3 }, serjeant: AT_TABLE, chaplain: { x: 0.95, y: 0, z: 8.1 }, leg: 1.5 },
  { speaker: { x: -0.95, y: 0, z: 8.3 }, serjeant: AT_TABLE, chaplain: { x: 0.95, y: 0, z: 8.1 }, leg: 0.3, laid: true },
  { ...SIDE, serjeant: WITHDRAWN, leg: 1.4, laid: true },
  { ...SIDE, serjeant: WITHDRAWN, leg: 0.3, laid: true, prayers: true },
  { speaker: FOOT, serjeant: WITHDRAWN, chaplain: OUT, leg: 1.5, laid: true },
  { speaker: { x: STAIRS.at(-1).x + STAIR / 2, y: STAIRS.at(-1).top, z: 15.45 }, serjeant: WITHDRAWN, chaplain: OUT, leg: 3.1, laid: true, climbing: true },
  { speaker: CHAIR, serjeant: WITHDRAWN, chaplain: OUT, leg: 0.8, laid: true },
];
export const SEATED_AT = PROCESSION.length - 1; // the stage at which the Speaker is in the chair
export const PRAYERS_AT = PROCESSION.findIndex((p) => p.prayers);

const startTag = (beat) => {
  if (beat < 2) return "The Speaker’s procession, led by the Serjeant at Arms with the Mace";
  if (beat === 2) return "The Mace goes on the Table: the House can sit";
  if (beat === PRAYERS_AT) return "Prayers, in private: MPs stand facing their benches";
  if (beat > SEATED_AT) return "The cameras go on and business begins";
  return beat > PRAYERS_AT ? "Prayers over: the Speaker takes the chair" : null;
};
const FROM_SEAT = "A backbencher speaks from their own place";
const FROM_BOX = "A minister answers from the despatch box";

// Where the camera points, like the coverage on television: `zoom` times closer, centred on a spot in the room.
const look = (x, y, z, zoom) => { const [fx, fy] = project(x, y, z); return { x: fx, y: fy, zoom }; };
const ON_SPEAKER = look(0, 2.9, 15.6, 1.75);
const ON_BOXES = look(0, 1.2, 10.4, 1.55);
const onSeat = (id, zoom) => { const s = byId.get(id); return look(s.x * 0.85, s.y + 1.1, s.z, zoom); };

// One moment at one stage. `up` are standing where they sit; `at` moves someone (standing) to another spot; `gone` are out of the room; `ring` are picked out; `noise` are shouting;
// `focus`, when set, are the only MPs left bright; `cam` is where the camera points; `walkers` are the people in the procession; `turned` means everyone faces their bench;
// `tag` is a line of explanation for the foot of the picture.
export function scene(key, beat) {
  const s = { up: new Set(), at: new Map(), gone: new Set(), ring: new Set(), noise: new Set(), focus: null, cam: null, speakerUp: false, speakerAt: CHAIR, walkers: null, mace: true, tellers: 0, actors: {}, note: null, turned: false, tag: null };
  const actor = (name, id) => { s.actors[name] = id; };
  const toBox = (id) => s.at.set(id, BOX[byId.get(id).side]);
  const rise = () => { s.speakerUp = true; };

  if (key === "prayers") {
    const i = Math.min(beat, SEATED_AT);
    const { speaker, serjeant, chaplain, leg, laid = false, prayers = false, climbing = false } = PROCESSION[i];
    s.speakerAt = speaker;
    s.speakerUp = i < SEATED_AT;
    s.walkers = { speaker, serjeant, chaplain, leg, climbing, left: chaplain === OUT, withdrawn: serjeant === WITHDRAWN };
    s.mace = laid;
    s.tag = startTag(beat);
    if (prayers) { for (const p of SEATS) s.up.add(p.id); s.turned = true; }
    // the camera is already on the chair while the Speaker walks to the stairs, so it is still while they climb
    if (i >= SEATED_AT - 2) s.cam = look(-0.8, 1.9, 15.5, 1.9);
  } else if (key === "number") {
    actor("mp", "o1-4"); actor("minister", "g0-4");
    if (beat === 1) { toBox("g0-4"); s.cam = ON_BOXES; s.tag = FROM_BOX; } else { s.up.add("o1-4"); s.cam = onSeat("o1-4", 1.4); s.tag = FROM_SEAT; }
  } else if (key === "bobbing") {
    const bob = SEATS.filter((p, n) => pick(n, beat === 3 ? 0.22 : 0.3));
    if (beat === 1 || beat === 3) { for (const p of bob) s.up.add(p.id); s.focus = s.up; }
    // the line stays put while they sit and stand again, so it is read once and does not blink
    if (beat >= 1 && beat <= 3) s.tag = "Only MPs who want to speak stand up";
    if (beat >= 4) { s.up.add("o1-3"); s.ring.add("o1-3"); s.focus = new Set(["o1-3"]); s.cam = onSeat("o1-3", 1.45); s.note = { id: "o1-3", text: "Called to speak" }; s.tag = FROM_SEAT; }
  } else if (key === "pmqs") {
    actor("loto", "o0-4"); actor("pm", "g0-4");
    toBox(beat % 2 ? "g0-4" : "o0-4");
    s.cam = ON_BOXES;
  } else if (key === "urgent") {
    actor("mp", "o2-6"); actor("minister", "g0-5");
    if (beat === 1) { toBox("g0-5"); s.cam = ON_BOXES; s.tag = FROM_BOX; } else { s.up.add("o2-6"); s.cam = onSeat("o2-6", 1.45); s.tag = FROM_SEAT; }
  } else if (key === "point") {
    actor("mp", "o2-3");
    if (beat === 0) { s.up.add("o2-3"); s.cam = onSeat("o2-3", 1.4); } else s.cam = ON_SPEAKER;
  } else if (key === "friend") {
    actor("mp", "g1-4");
    s.up.add("g1-4");
    s.ring.add(beat >= 1 ? "o1-6" : "g2-6");
    s.cam = look(0, 1.6, 10.5, 1.22);
  } else if (key === "order") {
    if (beat === 0) SEATS.forEach((p, n) => { if (pick(n, 0.6)) s.noise.add(p.id); });
    else { rise(); s.cam = ON_SPEAKER; s.tag = "The Speaker stands, so everyone else must sit"; }
  } else if (key === "voice") {
    for (const p of SEATS) if ((beat === 0 && p.side === "g") || beat === 1) s.noise.add(p.id);
    if (beat >= 2) s.cam = { ...ON_SPEAKER, zoom: 1.45 };
  } else if (key === "result") {
    s.tellers = beat >= 1 ? 4 : 0;
    if (beat >= 1) { s.cam = look(0, 1.45, 9.4, 1.1); s.tag = "A teller from the winning side reads out the numbers"; }
  } else if (key === "adjourn") {
    actor("mp", "o1-5"); actor("minister", "g0-5");
    const stay = new Set(["o1-5", "g0-5", "g1-6", "o3-2", "g2-1", "o0-8"]);
    for (const p of SEATS) if (!stay.has(p.id)) s.gone.add(p.id);
    if (beat >= 2) { toBox("g0-5"); s.cam = ON_BOXES; s.tag = FROM_BOX; }
    else if (beat === 1) { s.up.add("o1-5"); s.cam = onSeat("o1-5", 1.4); s.tag = FROM_SEAT; }
    else s.cam = { ...ON_SPEAKER, zoom: 1.45 };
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
const WINNING_TELLER = 2; // the first of the two who stand on the Speaker's left

// The point a speech bubble hangs from: just above the speaker's head. The two "side" names, with a number, are places over the benches for shouts.
const SHOUTS = { govside: [-3.4, 2.6, 9.4], govside2: [-3.8, 3.1, 13], oppside: [3.4, 2.6, 9.4], oppside2: [3.8, 3.1, 13] };
export function anchor(who, s) {
  if (who === "speaker") return project(s.speakerAt.x, s.speakerAt.y + (s.speakerUp ? 1.75 : 1.3), s.speakerAt.z);
  if (who === "teller") { const t = tellerSpot(WINNING_TELLER); return project(t.x, 1.7, t.z); }
  if (SHOUTS[who]) return project(...SHOUTS[who]);
  const seat = byId.get(s.actors[who] ?? who);
  if (!seat) return project(0, 2, 10);
  const p = placeOf(seat, s);
  const standing = s.at.has(seat.id) || s.up.has(seat.id);
  return project(p.x, p.y + (standing ? 1.55 : 1.05), p.z);
}
