import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { tween } from "../lib/tween";

// A headline figure that counts up to its value the first time it scrolls into view. The text it settles on is exactly the text it was given
// ("£39,200", "5.6 times", "32.7%"); a value that is not a plain figure, or a visitor who asks for less motion, just gets the text.
// The final text is laid out invisibly underneath the counting one, so the space it needs is reserved from the start. Without that, "68.3 million" in a narrow tile wrapped
// onto a second line on some frames of the count and not others, and the tile (and everything below it) changed height on every frame.
const PLAIN = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(\D*)$/;

function parse(text) {
  if (typeof text !== "string") return null;
  const m = PLAIN.exec(text.trim());
  if (!m) return null;
  const raw = m[2];
  const value = Number(raw.replace(/,/g, ""));
  if (!Number.isFinite(value) || value === 0 || value > 1e9) return null;
  return { pre: m[1], post: m[3], value, decimals: raw.includes(".") ? raw.split(".")[1].length : 0, commas: raw.includes(",") };
}

const show = (p, v) => `${p.pre}${v.toLocaleString("en-GB", { minimumFractionDigits: p.decimals, maximumFractionDigits: p.decimals, useGrouping: p.commas })}${p.post}`;

export default function CountValue({ children }) {
  const ref = useRef(null);
  const parts = parse(children);
  const calm = typeof window === "undefined" || !window.matchMedia || typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const active = Boolean(parts) && !calm;
  // As soon as any of it shows, so a figure at the bottom edge of the screen never stands there reading "0".
  const inView = useInView(ref, { once: true });
  const [text, setText] = useState(children);
  const [landed, setLanded] = useState(null);
  // The figure last on screen, so a change (a new time window, say) counts on from there and not from nought again.
  const from = useRef(0);

  useEffect(() => {
    if (!active) { from.current = 0; return undefined; }
    if (!inView) return undefined;
    const start = from.current;
    if (start === parts.value) { setLanded(children); return undefined; }
    let controls;
    let done = false;
    const finish = () => { if (done) return; done = true; controls?.stop(); from.current = parts.value; setLanded(children); };
    controls = tween(start, parts.value, { duration: 1.1, ease: [0.22, 1, 0.36, 1], onUpdate: (v) => { from.current = v; setText(show(parts, v)); }, onComplete: finish });
    // A hidden, busy or slowed tab may not draw the frames. Whatever happens, the figure ends on the value it was given.
    const guard = setTimeout(finish, 1600);
    return () => { clearTimeout(guard); controls.stop(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, inView, children]);

  // Not counting (zero, text, reduced motion): always the value it was given, never a leftover from an earlier count.
  if (!active) return <span ref={ref}>{children}</span>;
  // Once it has landed it is drawn afresh as ordinary text, so nothing left over from the count can stay on screen.
  if (landed === children) return <span ref={ref} style={{ display: "inline-grid" }}><span key="landed">{children}</span></span>;
  return (
    <span ref={ref} style={{ display: "inline-grid" }}>
      <span data-count-final="" aria-hidden="true" style={{ gridArea: "1 / 1", visibility: "hidden" }}>{children}</span>
      <span data-counting="" aria-hidden="true" style={{ gridArea: "1 / 1" }}>{!inView ? show(parts, 0) : text}</span>
      <span className="sr-only">{children}</span>
    </span>
  );
}
