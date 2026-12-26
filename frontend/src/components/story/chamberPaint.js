import { DOOR_Z, project, ROWS, scaleAt, STAIR, STAIRS, TIERS, tierX, tierY, VIEW } from "./commonsScene";

// Draws the Chamber on a canvas. The whole picture is painted afresh for every frame, so nothing can be left behind or half drawn by a browser that only repaints the parts it
// thinks have changed, which is what Safari's engine did to the drawing this replaced. Positions come from commonsScene and movement from chamberMotion.

const quad = (ctx, pts, fill, stroke, width = 1) => {
  ctx.beginPath();
  pts.forEach(([x, y, z], i) => { const [px, py] = project(x, y, z); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
};
const circle = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); };

// the walls, floor and the Speaker's chair with its stairs
export function paintRoom(ctx) {
  ctx.fillStyle = "#10231b";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  quad(ctx, [[-6.2, 0, 16.6], [6.2, 0, 16.6], [6.2, 0, 5], [-6.2, 0, 5]], "#223f31");
  for (const n of [-1, 1]) {
    quad(ctx, [[6.2 * n, 0, 16.6], [6.2 * n, 6, 16.6], [6.2 * n, 6, 5.4], [6.2 * n, 0, 5.4]], "#152c22");
    quad(ctx, [[6.18 * n, 0, DOOR_Z[0]], [6.18 * n, 2.7, DOOR_Z[0]], [6.18 * n, 2.7, DOOR_Z[1]], [6.18 * n, 0, DOOR_Z[1]]], "#3b2a14", "#8a6a32", 2);
    quad(ctx, [[6.1 * n, 3.3, 16.6], [6.1 * n, 3.5, 16.6], [6.1 * n, 3.5, 5.4], [6.1 * n, 3.3, 5.4]], "#8a6a32");
    for (const z of [7, 8.6, 10.2, 11.8, 13.4, 15]) quad(ctx, [[6.1 * n, 3.5, z], [6.1 * n, 4.1, z], [6.1 * n, 4.1, z + 0.12], [6.1 * n, 3.5, z + 0.12]], "#5e4a26");
  }
  for (const x of [-3.9, -2.3, 2.3, 3.9]) quad(ctx, [[x - 0.45, 2.3, 16.6], [x - 0.45, 4.4, 16.6], [x, 4.95, 16.6], [x + 0.45, 4.4, 16.6], [x + 0.45, 2.3, 16.6]], "#1d3b2d", "#6f5a30", 1.5);
  for (const x of [-1.75, 1.75]) quad(ctx, [[x - 0.04, 0, 5.6], [x + 0.04, 0, 5.6], [x + 0.04, 0, 15], [x - 0.04, 0, 15]], "#c4554c");
  quad(ctx, [[-1, 0, 15.9], [-1, 3, 15.9], [0, 3.7, 15.9], [1, 3, 15.9], [1, 0, 15.9]], "#5b4120", "#a87c3a", 2);
  quad(ctx, [[-0.55, 0, 15.6], [-0.55, 1.9, 15.6], [0.55, 1.9, 15.6], [0.55, 0, 15.6]], "#3f2c16");
  for (const { x, top } of STAIRS) {
    quad(ctx, [[x, 0, 15.45], [x, top, 15.45], [x + STAIR, top, 15.45], [x + STAIR, 0, 15.45]], "#4a3319", "#a87c3a", 1);
    quad(ctx, [[x, top, 15.45], [x, top, 15.85], [x + STAIR, top, 15.85], [x + STAIR, top, 15.45]], "#8a6a32", "#c99a4c", 0.8);
  }
  quad(ctx, [[-0.6, 1.9, 15.7], [-0.6, 3.1, 15.7], [0.6, 3.1, 15.7], [0.6, 1.9, 15.7]], "#8f3430", "#e0b45a", 1.5);
}

// the arms of the Speaker's chair, drawn in front of whoever is in it so that they are seen to sit down into it
export function paintChairArms(ctx) {
  for (const n of [-1, 1]) {
    quad(ctx, [[0.44 * n, 1.9, 15.38], [0.64 * n, 1.9, 15.38], [0.64 * n, 2.24, 15.38], [0.44 * n, 2.24, 15.38]], "#5b4120", "#c99a4c", 1.2);
    quad(ctx, [[0.42 * n, 2.24, 15.38], [0.66 * n, 2.24, 15.38], [0.66 * n, 2.34, 15.38], [0.42 * n, 2.34, 15.38]], "#8a6a32", "#e0b45a", 1);
  }
}

// A despatch box: dark wood with a sloping lid, brass corners, a strap, a lock and two hinges. The side facing the middle of the Table is the one in view.
function paintBox(ctx, x) {
  const w = 0.27, near = 10.15, far = 10.75, base = 0.85, lip = 1.13, back = 1.22;
  const inner = x < 0 ? x + w : x - w;
  quad(ctx, [[inner, base, near], [inner, base, far], [inner, back, far], [inner, lip, near]], "#4a2c14", "#120a04", 1);
  quad(ctx, [[x - w, lip, near], [x + w, lip, near], [x + w, back, far], [x - w, back, far]], "#8a5a28", "#120a04", 1);
  quad(ctx, [[x - w, base, near], [x + w, base, near], [x + w, lip, near], [x - w, lip, near]], "#6b421d", "#120a04", 1);
  const brass = "#e7bd63";
  quad(ctx, [[x - w, lip - 0.045, near], [x + w, lip - 0.045, near], [x + w, lip, near], [x - w, lip, near]], brass);
  for (const [cx, dir] of [[x - w, 1], [x + w, -1]]) {
    quad(ctx, [[cx, base, near], [cx + 0.09 * dir, base, near], [cx, base + 0.09, near]], brass);
    quad(ctx, [[cx, lip - 0.045, near], [cx + 0.09 * dir, lip - 0.045, near], [cx, lip - 0.135, near]], brass);
  }
  quad(ctx, [[x - 0.055, lip - 0.15, near], [x + 0.055, lip - 0.15, near], [x + 0.055, lip - 0.02, near], [x - 0.055, lip - 0.02, near]], brass, "#120a04", 0.8);
  quad(ctx, [[x - 0.012, lip - 0.12, near], [x + 0.012, lip - 0.12, near], [x + 0.012, lip - 0.07, near], [x - 0.012, lip - 0.07, near]], "#120a04");
  for (const hx of [x - 0.15, x + 0.15]) quad(ctx, [[hx - 0.035, back - 0.015, far - 0.1], [hx + 0.035, back - 0.015, far - 0.1], [hx + 0.035, back, far], [hx - 0.035, back, far]], brass);
}

// the Table, the two despatch boxes and, once it has been laid there, the Mace
export function paintTable(ctx, mace) {
  quad(ctx, [[-0.78, 0.85, 8.8], [0.78, 0.85, 8.8], [0.78, 0.85, 13.2], [-0.78, 0.85, 13.2]], "#4c2f18", "#b88a44", 1.5);
  quad(ctx, [[-0.78, 0, 8.8], [0.78, 0, 8.8], [0.78, 0.85, 8.8], [-0.78, 0.85, 8.8]], "#35200f", "#b88a44", 1.5);
  for (const x of [-0.5, 0.5]) paintBox(ctx, x);
  if (mace > 0) {
    const [x, y] = project(0, 0.95, 9.2);
    ctx.save();
    ctx.globalAlpha = mace;
    ctx.strokeStyle = ctx.fillStyle = "#e0b45a";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x + 22, y); ctx.stroke();
    circle(ctx, x + 24, y, 5.5); ctx.fill();
    circle(ctx, x - 26, y, 3.5); ctx.fill();
    ctx.restore();
  }
}

// one run of green bench: the back, the seat, the drop to the floor and the end nearest us
const BENCH_Z = [[ROWS[0] - 0.45, ROWS[4] + 0.45], [ROWS[5] - 0.45, ROWS[9] + 0.45]];
export function paintBench(ctx, side, k) {
  const sign = side === "g" ? -1 : 1;
  const inner = sign * (tierX(k) - 0.4), outer = sign * (tierX(k) + 0.3), y = tierY(k);
  for (const [near, far] of BENCH_Z) {
    quad(ctx, [[outer, y, near], [outer, y + 0.62, near], [outer, y + 0.62, far], [outer, y, far]], "#2f6648", "#10231b", 1);
    quad(ctx, [[inner, y, near], [outer, y, near], [outer, y, far], [inner, y, far]], "#4a8f68");
    quad(ctx, [[inner, y - 0.45, near], [inner, y, near], [inner, y, far], [inner, y - 0.45, far]], "#35704f");
    quad(ctx, [[inner, y - 0.45, near], [outer, y - 0.45, near], [outer, y, near], [inner, y, near]], "#27543c");
  }
}

// One person, in metres about their own feet. Seated and standing are two outlines of their own, so the edge round whoever is talking runs unbroken from head to foot.
const SITTING = "M-.29 0V-.36Q-.29-.64 0-.64Q.29-.64.29-.36V0Z";
// `rise` is how far up they are, 0 to 1 (a little over while they spring up): the legs lengthen with it, so sitting down and standing up have no frame where the figure changes shape.
const standing = (rise, left = 0.45, right = 0.45) => `M-.29 0V-.36Q-.29-.64 0-.64Q.29-.64.29-.36V0H.22V${(right * rise).toFixed(3)}H.04V${(0.09 * rise).toFixed(3)}H-.04V${(left * rise).toFixed(3)}H-.22V0Z`;
let shapes = null;
const outline = () => shapes ?? (shapes = { sit: new Path2D(SITTING), stand: new Path2D(standing(1)), collar: new Path2D("M-.1-.63 0-.4.1-.63Z") });

const BODY = { g: "#8db6ea", o: "#eb97a8", speaker: "#0d0b09", clerk: "#e6dfc9", serjeant: "#e6dfc9", teller: "#e6dfc9", winner: "#f7c948", chaplain: "#3a3f4a" };
const DIM = { g: "#4d6a89", o: "#85545f" };
const mix = (a, b, t) => {
  if (t <= 0) return a;
  if (t >= 1) return b;
  const n = (hex, i) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(",")})`;
};

export function paintPerson(ctx, p) {
  if (p.alpha <= 0.01) return;
  const [sx, sy] = project(p.x, p.y, p.z);
  const k = scaleAt(p.z);
  const shape = outline();
  const rise = Math.max(0, p.up);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.scale(k, k);
  ctx.lineJoin = "round";
  if (rise > 0.01) {
    ctx.globalAlpha = p.alpha * Math.min(1, rise);
    ctx.fillStyle = "rgba(0,0,0,.38)";
    ctx.beginPath(); ctx.ellipse(0, 0, 0.36, 0.09, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.translate(0, p.bob);
  if (p.lean) ctx.rotate(p.lean);
  if (p.ring) {
    ctx.globalAlpha = p.alpha * p.pulse;
    circle(ctx, 0, -0.5 - 0.45 * Math.min(1, rise), 0.8);
    ctx.fillStyle = "rgba(242,193,78,.18)"; ctx.fill();
    ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 0.1; ctx.stroke();
  }
  ctx.globalAlpha = p.alpha;
  // half way between standing and sitting the Speaker bends a little, as someone lowering themselves into a chair does
  if (p.kind === "speaker" && rise > 0 && rise < 1) ctx.scale(1, 1 - 0.1 * Math.sin(Math.PI * rise));
  ctx.translate(0, -0.45 * rise);
  // turned to face their own bench: seen a little side on, with the head towards the wall
  const lean = (p.x < 0 ? -1 : 1) * p.turn;
  const body = new Path2D();
  body.addPath(rise <= 0 ? shape.sit : rise === 1 && p.legL == null ? shape.stand : new Path2D(standing(rise, p.legL, p.legR)), { a: 1 - 0.2 * p.turn, d: 1 });
  const head = new Path2D();
  head.arc(0.09 * lean, -0.82 + p.talk, 0.17, 0, Math.PI * 2);
  // The edge is drawn first, under both shapes, so it runs round the outside of the whole figure and is the same width on everyone, near or far, however close the camera is.
  ctx.strokeStyle = p.lit ? "#fffdf4" : p.kind === "speaker" ? "#f2c14e" : "#030806";
  ctx.lineWidth = (2 * (p.lit ? 2.2 : p.kind === "speaker" ? 1.4 : 1)) / (k * (p.zoom ?? 1));
  ctx.stroke(body);
  ctx.stroke(head);
  ctx.fillStyle = DIM[p.kind] ? mix(BODY[p.kind], DIM[p.kind], p.dim) : BODY[p.kind];
  ctx.fill(body);
  if (p.kind === "speaker" || p.kind === "chaplain") { ctx.fillStyle = "#fff"; ctx.fill(shape.collar); }
  ctx.fillStyle = mix("#f1dfbd", "#9a8d74", p.dim);
  ctx.fill(head);
  if (p.carry) {
    // the Mace, held upright at the Serjeant's side
    ctx.strokeStyle = ctx.fillStyle = "#f2c14e";
    ctx.lineWidth = 0.09; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0.34, -0.2); ctx.lineTo(0.34, -1); ctx.stroke();
    circle(ctx, 0.34, -1.06, 0.075); ctx.fill();
  }
  if (p.marks > 0) {
    ctx.globalAlpha = p.alpha * p.marks;
    ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 0.075; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.27, -1.05); ctx.lineTo(-0.42, -1.2); ctx.moveTo(0, -1.1); ctx.lineTo(0, -1.32); ctx.moveTo(0.27, -1.05); ctx.lineTo(0.42, -1.2);
    ctx.stroke();
  }
  ctx.restore();
}

// rings spreading from the chair on "Order!": `age` is how long, in milliseconds, since the call
export function paintCall(ctx, age) {
  const [x, y] = project(0, 2.5, 15.6);
  ctx.save();
  ctx.strokeStyle = "#f2c14e";
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    const t = (age - i * 280) / 1500;
    if (t < 0 || t >= 2) continue;
    const u = t % 1;
    ctx.globalAlpha = 0.9 * (1 - u);
    circle(ctx, x, y, 26 * (0.6 + 3.6 * u));
    ctx.stroke();
  }
  ctx.restore();
}

// the darkening towards the edges, over the part of the picture that is on show
export function paintShade(ctx, crop) {
  ctx.save();
  ctx.translate(crop.x + crop.w / 2, VIEW.h * 0.42);
  ctx.scale(crop.w, VIEW.h);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.7);
  g.addColorStop(0.55, "rgba(0,0,0,0)");
  g.addColorStop(1, "rgba(0,0,0,.45)");
  ctx.fillStyle = g;
  ctx.fillRect(-0.5, -0.42, 1, 1);
  ctx.restore();
}

export const TIERS_BACK_FIRST = TIERS.toReversed();
