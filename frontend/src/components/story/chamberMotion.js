// How things in the chamber drawing get from one place to another: a number that eases towards its target. No drawing and no clock of its own, so it can be tested.
export const linear = (t) => t;
export const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2);
export const overshoot = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

// Up a flight of `n` stairs as one unbroken movement: the rise gathers on each step and eases over its edge, and never quite stops, so it reads as climbing and not as a
// glide or a stutter.
export const climb = (t, n = 5) => {
  if (t >= 1) return 1;
  const k = Math.floor(t * n);
  const f = Math.min(1, (t * n - k) / 0.65);
  return 0.25 * t + (0.75 * (k + f * f * (3 - 2 * f))) / n;
};

// How far through a footstep a walker is, 0 to 1: a whole number of steps fits the walk, so it starts and ends with both feet on the floor and nothing snaps back.
export function stride(tween, now) {
  const { t0, dur } = tween;
  const through = dur > 0 ? (now - t0) / dur : 1;
  if (through <= 0 || through >= 1) return 0;
  return Math.abs(Math.sin(Math.PI * through * Math.max(1, Math.round(dur / 300))));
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
