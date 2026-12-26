/** @jsxImportSource react */
import { useEffect, useRef } from "react";
import { CHAIR, placeOf, SEATS, tellerSpot, VIEW, FLIGHT } from "./commonsScene";
import { aim, easeInOut, isMoving, overshoot, still, stride, valueAt, walk, climb, linear } from "./chamberMotion";
import { paintBench, paintCall, paintPerson, paintRoom, paintShade, paintTable, TIERS_BACK_FIRST, paintChairArms } from "./chamberPaint";

// The moving picture of the Chamber: who should be where (from the scene), eased there frame by frame and painted. The loop stops once everything has come to rest.

const TALKING = [500, 500 + 9 * 340]; // the head of whoever has the floor moves for this long after they get it

// Everyone who should be in the picture for this moment, and how they should look.
function cast(s, lit, bright) {
  const mps = SEATS.map((seat) => {
    const to = placeOf(seat, s);
    const scatter = ((seat.row * 37 + seat.tier * 61 + (seat.side === "g" ? 0 : 17)) % 100) / 100;
    const noise = s.noise.has(seat.id);
    return {
      id: seat.id, mp: true, side: seat.side, tier: seat.tier, row: seat.row, x: to.x, y: to.y, z: to.z, kind: seat.side, gone: Boolean(to.gone), walk: s.at.has(seat.id) || Boolean(to.gone),
      up: s.up.has(seat.id) || s.at.has(seat.id) || Boolean(to.gone), turn: s.turned && !to.gone, ring: s.ring.has(seat.id), noise, marks: noise && scatter < 0.3, lit: lit.has(seat.id),
      dim: Boolean(bright?.size) && !bright.has(seat.id) && !s.ring.has(seat.id), delay: Math.round(scatter * (to.gone ? 1600 : 420)),
    };
  });
  const w = s.walkers;
  const leg = w ? w.leg * 1000 : 0;
  return [
    ...mps,
    ...[-0.45, 0, 0.45].map((x, i) => ({ id: `clerk${i}`, x, y: 0.45, z: 13.9, kind: "clerk" })),
    ...Array.from({ length: s.tellers }, (_, i) => ({ id: `teller${i}`, ...tellerSpot(i), up: true, kind: i >= 2 ? "winner" : "teller", delay: i * 120, enter: true })),
    { id: "speaker", ...(w ? w.speaker : CHAIR), kind: "speaker", up: s.speakerUp, walk: Boolean(w), leg, procession: Boolean(w), climbing: Boolean(w?.climbing) },
    ...(w ? [
      { id: "serjeant", ...w.serjeant, kind: "serjeant", up: true, walk: true, leg, carry: !s.mace, procession: true, gone: w.withdrawn },
      { id: "chaplain", ...w.chaplain, kind: "chaplain", up: true, walk: true, leg, gone: w.left, procession: true },
    ] : []),
  ];
}

// Point every part of the picture at its new target.
function retarget(store, people, cam, s, now, calm) {
  const keep = new Set(people.map((p) => p.id));
  for (const id of store.figures.keys()) if (!keep.has(id)) store.figures.delete(id);
  for (const p of people) {
    let f = store.figures.get(p.id);
    if (!f) {
      f = { x: still(p.x), y: still(p.y), z: still(p.z), up: still(p.up ? 1 : 0), turn: still(p.turn ? 1 : 0), dim: still(p.dim ? 1 : 0), alpha: still(p.enter && !calm ? 0 : p.gone ? 0 : 1), litAt: null };
      store.figures.set(p.id, f);
    }
    const t = (ms) => (calm ? 0 : ms);
    const delay = calm ? 0 : p.delay ?? 0;
    const move = p.procession ? p.leg : p.gone ? 2200 : 1200;
    const ease = p.climbing ? linear : p.procession ? walk : easeInOut;
    for (const axis of ["x", "y", "z"]) f[axis] = aim(f[axis], p[axis], now, t(move), delay, ease);
    // The Speaker reaches the chair and only then sits, gently; MPs spring to their feet.
    const sits = p.procession && !p.up;
    f.up = aim(f.up, p.up ? 1 : 0, now, t(sits ? 700 : 450), sits ? t(p.leg) : delay, sits ? easeInOut : overshoot);
    f.turn = aim(f.turn, p.turn ? 1 : 0, now, t(600), delay);
    f.dim = aim(f.dim, p.dim ? 1 : 0, now, t(350));
    f.alpha = aim(f.alpha, p.gone ? 0 : 1, now, t(500), p.gone ? delay + (p.procession ? p.leg - 400 : 1700) : delay);
    if (p.lit && f.litAt == null) f.litAt = now;
    if (!p.lit) f.litAt = null;
    f.spec = p;
  }
  for (const k of ["zoom", "x", "y"]) store.cam[k] = aim(store.cam[k], cam[k], now, calm ? 0 : 1100);
  store.mace = aim(store.mace, s.mace ? 1 : 0, now, calm ? 0 : 600);
}

// One frame. Says whether anything is still moving.
function paint(ctx, store, crop, now, calm) {
  let busy = false;
  const zoom = valueAt(store.cam.zoom, now);
  const live = [...store.figures.values()].map((f) => {
    const p = f.spec;
    const moving = isMoving(f.x, now) || isMoving(f.y, now) || isMoving(f.z, now);
    if (moving || ["up", "turn", "dim", "alpha"].some((k) => isMoving(f[k], now))) busy = true;
    const since = f.litAt == null || calm ? -1 : now - f.litAt;
    const talking = since >= 0 && since < TALKING[1];
    if (talking || ((p.noise || p.ring) && !calm)) busy = true;
    let bob = 0;
    // on the stairs he goes up one step at a time (chamberMotion.js climb), in place of the straight line between the floor and the top
    const step = p.climbing && !calm && isMoving(f.y, now) ? climb((now - f.y.t0) / f.y.dur, FLIGHT) : null;
    if (!calm && moving && p.walk) bob = p.climbing ? 0 : -0.07 * stride([f.x, f.z, f.y].find((axis) => isMoving(axis, now)) ?? f.x, now);
    else if (!calm && p.noise) bob = -0.13 * Math.abs(Math.sin((Math.PI * (now + (p.delay ?? 0))) / 380));
    return {
      ...p, zoom, x: valueAt(f.x, now), y: valueAt(f.y, now), z: valueAt(f.z, now), up: valueAt(f.up, now), turn: valueAt(f.turn, now), dim: valueAt(f.dim, now), alpha: valueAt(f.alpha, now), bob,
      talk: talking && since > TALKING[0] ? -0.07 * Math.abs(Math.sin((Math.PI * (since - TALKING[0])) / 340)) : 0,
      pulse: calm ? 1 : 0.75 + 0.25 * Math.sin((Math.PI * now) / 1200),
      marks: p.marks ? (calm ? 1 : 0.7 + 0.3 * Math.sin((Math.PI * now) / 500)) : 0,
      carry: p.carry,
      ...step,
    };
  });
  if (["zoom", "x", "y"].some((k) => isMoving(store.cam[k], now)) || isMoving(store.mace, now)) busy = true;

  const scale = ctx.canvas.width / crop.w;
  ctx.setTransform(scale, 0, 0, scale, -crop.x * scale, 0);
  ctx.clearRect(crop.x, 0, crop.w, VIEW.h);
  ctx.save();
  ctx.translate(valueAt(store.cam.x, now), valueAt(store.cam.y, now));
  ctx.scale(zoom, zoom);
  paintRoom(ctx);
  const call = store.callAt == null || calm ? -1 : now - store.callAt;
  if (call >= 0 && call < 3600) { paintCall(ctx, call); busy = true; }
  // Farthest first: whoever is behind the Table, the Table, each side's benches from the back with their MPs, then whoever is on the floor in front.
  const others = live.filter((p) => !p.mp).sort((a, b) => b.z - a.z);
  for (const p of others) if (p.z >= 13.2) paintPerson(ctx, p);
  paintChairArms(ctx);
  paintTable(ctx, valueAt(store.mace, now));
  for (const tier of TIERS_BACK_FIRST) {
    for (const side of ["g", "o"]) {
      paintBench(ctx, side, tier);
      for (const p of live.filter((q) => q.mp && q.side === side && q.tier === tier).sort((a, b) => b.row - a.row)) paintPerson(ctx, p);
    }
  }
  for (const p of others) if (p.z < 13.2) paintPerson(ctx, p);
  ctx.restore();
  paintShade(ctx, crop);
  return busy;
}

const fresh = (cam, s) => ({ figures: new Map(), cam: { zoom: still(cam.zoom), x: still(cam.x), y: still(cam.y) }, mace: still(s.mace ? 1 : 0), callAt: null, scene: null });

// `id` changes when the moment is opened or replayed, so the procession starts again from the door and does not drift back to it.
export default function ChamberCanvas({ id, scene: s, cam, lit, bright, calling, crop, active, calm, label }) {
  const ref = useRef(null);
  const store = useRef(null);
  const redraw = useRef(() => {});

  useEffect(() => {
    const canvas = ref.current;
    const ctx = typeof Path2D === "undefined" ? null : canvas?.getContext?.("2d");
    if (!ctx) return undefined;
    const now = performance.now();
    if (!store.current) store.current = fresh(cam, s);
    const st = store.current;
    if (st.scene !== id) {
      for (const who of ["speaker", "serjeant", "chaplain"]) st.figures.delete(who);
      st.scene = id;
      st.callAt = null;
    }
    if (calling && st.callAt == null) st.callAt = now;
    if (!calling) st.callAt = null;
    retarget(st, cast(s, lit, bright), cam, s, now, calm);
    let frame = 0;
    const size = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.round((box.width || crop.w) * dpr);
      const h = Math.round((w * VIEW.h) / crop.w);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    };
    const draw = () => {
      cancelAnimationFrame(frame);
      size();
      if (paint(ctx, st, crop, performance.now(), calm) && active) frame = requestAnimationFrame(draw);
    };
    redraw.current = draw;
    draw();
    return () => cancelAnimationFrame(frame);
  });

  useEffect(() => {
    if (typeof ResizeObserver === "undefined" || !ref.current) return undefined;
    const ro = new ResizeObserver(() => redraw.current());
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return <canvas ref={ref} className="wp-canvas" role="img" aria-label={label} style={{ aspectRatio: `${crop.w} / ${VIEW.h}` }} />;
}
