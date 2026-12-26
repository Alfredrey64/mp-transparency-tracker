// How things in the chamber drawing get from one place to another: a number that eases towards its target. No drawing and no clock of its own, so it can be tested.
export const linear = (t) => t;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
export const overshoot = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

// A walk: it gathers pace, keeps an even one and slows to a stop, so nothing sets off or halts with a jerk. `ramp` is the share of the time spent at each end.
export const walk = (t, ramp = 0.18) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < ramp) return (t * t) / (2 * ramp * (1 - ramp));
  if (t > 1 - ramp) return 1 - ((1 - t) * (1 - t)) / (2 * ramp * (1 - ramp));
  return (t - ramp / 2) / (1 - ramp);
};

// How far through a footstep a walker is, 0 to 1: a whole number of steps fits the walk, so it starts and ends with both feet on the floor and nothing snaps back.
export function stride(tween, now) {
  const { t0, dur } = tween;
  const through = dur > 0 ? (now - t0) / dur : 1;
  if (through <= 0 || through >= 1) return 0;
  return Math.sin(Math.PI * through * Math.max(1, Math.round(dur / 300))) ** 2;
}

export const still = (value) => ({ from: value, to: value, t0: 0, dur: 0, ease: linear });

// `now`, `dur` and `delay` are in milliseconds.
export function valueAt(tween, now) {
  const { from, to, t0, dur, ease } = tween;
  if (dur <= 0 || now >= t0 + dur) return to;
  return now <= t0 ? from : from + (to - from) * ease((now - t0) / dur);
}
export const isMoving = (tween, now) => tween.from !== tween.to && now < tween.t0 + tween.dur;

// Head for a new target from wherever it has got to. The same target again changes nothing, so a redraw never restarts a walk.
export function aim(tween, to, now, dur = 0, delay = 0, ease = easeInOut) {
  if (tween.to === to) return tween;
  return dur <= 0 ? still(to) : { from: valueAt(tween, now), to, t0: now + delay, dur, ease };
}

// Going up a flight of stairs a step at a time: the leading foot lifts over the next step and plants, the body follows it up, the other foot joins it, and there is a moment's rest
// before the next. `u` is how far through the whole climb, 0 to 1; `stops` are the places stood on, the floor first. `legL` and `legR` are how long each leg is drawn, from the hips
// (0.45 standing), so a raised foot bends its leg; `lean` is the tilt of the body into the climb, in radians.
const LEG = 0.45;
const between = (a, b, s) => easeInOut(Math.min(1, Math.max(0, (s - a) / (b - a))));
const arc = (a, b, s) => (s <= a || s >= b ? 0 : Math.sin((Math.PI * (s - a)) / (b - a)));
export function climb(u, stops) {
  const steps = stops.length - 1;
  const at = Math.min(1, Math.max(0, u)) * steps;
  const k = Math.min(steps - 1, Math.floor(at));
  const s = at - k;
  const [from, to] = [stops[k], stops[k + 1]];
  const rise = to.y - from.y;
  const y = from.y + rise * between(0.2, 0.8, s);
  const x = from.x + (to.x - from.x) * between(0.1, 0.8, s);
  const lead = from.y + rise * between(0, 0.4, s) + 0.1 * arc(0, 0.4, s);
  const trail = from.y + rise * between(0.45, 0.85, s) + 0.1 * arc(0.45, 0.85, s);
  const length = (foot) => Math.min(0.62, Math.max(0.14, LEG - (foot - y)));
  return { x, y, legR: length(lead), legL: length(trail), lean: 0.09 * Math.sin(Math.PI * Math.min(1, s / 0.85)) ** 2 };
}
