import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { tween } from "../lib/tween";

// A number that counts up to its value the first time it scrolls into view.
// Shows the final value straight away for anyone who prefers reduced motion,
// and `format` lets callers keep their own formatting (commas, %, decimals).
//
// The final value is laid out invisibly underneath the counting number, so the space
// it needs is reserved from the start, and the counting number takes no part in sizing
// the box. Without that, a figure that is briefly wider than the final one (a 0 is wider
// than a 1) can push its neighbour onto another line and back, which makes the page jump.
// `anchor="end"`: for a figure with a unit right after it ("1.25 million"). The counting number is lined up with the right-hand end of the final figure, so a wider digit part-way
// through (2 is wider than 1) spills to the left, into empty space, and can never run into the unit; the figure and its unit can then sit close together.
export default function CountUp({ value, format = (n) => Math.round(n).toLocaleString("en-GB"), duration = 1.1, anchor = "start" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(null);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = tween(0, value, { duration, ease: "easeOut", onUpdate: setShown });
    return () => controls.stop();
  }, [inView, reduce, value, duration]);

  const final = format(value);
  if (reduce) return <span ref={ref}>{final}</span>;
  return (
    <span ref={ref} style={{ display: "inline-grid" }}>
      <span aria-hidden="true" style={{ gridArea: "1 / 1", visibility: "hidden" }}>{final}</span>
      <span style={{ gridArea: "1 / 1", width: 0, minWidth: "100%", height: 0, minHeight: "100%", whiteSpace: /\s/.test(String(final)) ? undefined : "nowrap", ...(anchor === "end" ? { display: "flex", justifyContent: "flex-end" } : null) }} aria-label={final}>{format(shown ?? 0)}</span>
    </span>
  );
}
