import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { tween } from "../lib/tween";

// A number that counts up to its value the first time it scrolls into view.
// Shows the final value straight away for anyone who prefers reduced motion,
// and `format` lets callers keep their own formatting (commas, %, decimals).
//
// While it counts, the final value is laid out invisibly to hold the space, and the counting number is drawn over it in a box of its own that takes no part in the layout.
// Without that, a figure that is briefly wider than the final one (a 0 is wider than a 1) can push its neighbour onto another line and back, which makes the page jump.
// That box is always exactly as wide as the figure in it. The figures font has no equal-width digits, so the figure changes width as it counts; held in a box only as wide as the
// final value, Safari could keep a narrower edge from an earlier frame and slice the side off the first digit, and a box made wide enough for anything could stick out of its card.
// Once the count ends the number is drawn afresh as ordinary text.
// The figures passed on the way up are rounded to no more places than the figure it ends on (and at most two), and `format` is told how many, so a formatter that does not round for
// itself can never show a string of decimals part-way through.
// `anchor="middle"`: for a figure that stands in the middle of its box; the counting number is centred on the place the final one will take.
// `anchor="end"`: for a figure with a unit right after it ("1.25 million"). The counting number is lined up with the right-hand end of the final figure, so a wider digit part-way
// through (2 is wider than 1) spills to the left, into empty space, and can never run into the unit; the figure and its unit can then sit close together.
// Where the box sits: from the left edge of the space, to its right edge, or centred on it (the margins centre it within a region 1em wider each side than the space).
const PLACE = { start: { left: 0, textAlign: "left" }, middle: { left: "-1em", right: "-1em", marginInline: "auto", textAlign: "center" }, end: { right: 0, textAlign: "right" } };

// Whether the final value is set on more than one line in the space it has. Only then must the counting figure be held to that space, to break in the same places.
function takesTwoLines(el) {
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = range.getClientRects?.() ?? [];
  return new Set(Array.from(rects, (r) => Math.round(r.top))).size > 1;
}

export default function CountUp({ value, format = (n) => Math.round(n).toLocaleString("en-GB"), duration = 1.1, anchor = "start" }) {
  const ref = useRef(null);
  // It starts as soon as any of it shows: held back until it was well inside the screen, a figure at the bottom edge stood there reading "0".
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState({ shown: 0, landed: null });

  const places = Number.isInteger(value) ? 0 : Math.min(2, (String(value).split(".")[1] ?? "").length);

  // The figure last on screen: a new value (a filter pressed, a window changed) counts on from there, and only the first time up is from nought.
  const last = useRef(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const step = 10 ** places;
    let done = false;
    let controls;
    const land = () => { if (done) return; done = true; controls?.stop(); last.current = value; setFrame({ shown: value, landed: value }); };
    controls = tween(last.current, value, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => { last.current = v; setFrame({ shown: Math.round(v * step) / step, landed: null }); },
      onComplete: land,
    });
    // A hidden, busy or slowed tab may not draw the frames; the figure still ends on its true value.
    const guard = setTimeout(land, duration * 1000 + 500);
    return () => { clearTimeout(guard); controls.stop(); };
  }, [inView, reduce, value, duration, places]);

  const final = format(value, places);
  const space = useRef(null);
  const [wraps, setWraps] = useState(false);
  // "0.66 million" usually fits on one line, and then it counts on one line with the same room to spare as a bare number. Where it takes two, it wraps exactly as the final value will.
  useLayoutEffect(() => {
    if (space.current) setWraps(takesTwoLines(space.current));
  }, [final]);
  if (reduce) return <span ref={ref}>{final}</span>;
  return (
    <span ref={ref} style={{ display: "inline-grid", position: "relative" }}>
      {frame.landed === value ? (
        <span key="landed" style={{ gridArea: "1 / 1" }}>{final}</span>
      ) : (
        <>
          <span key="space" ref={space} data-count-final="" aria-hidden="true" style={{ gridArea: "1 / 1", visibility: "hidden" }}>{final}</span>
          <span key="counting" data-counting="" aria-label={final} style={{ position: "absolute", top: 0, ...(wraps ? { left: 0, right: 0, textAlign: PLACE[anchor].textAlign } : { ...PLACE[anchor], width: "max-content", whiteSpace: "nowrap" }) }}>{format(frame.shown, places)}</span>
        </>
      )}
    </span>
  );
}
