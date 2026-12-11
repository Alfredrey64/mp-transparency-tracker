import { useCallback, useState } from "react";

// Whether an element has scrolled into view yet. It becomes true once and stays true, so a reveal plays one time. Without
// IntersectionObserver (old browsers, some test setups) everything counts as seen straight away.
const STEPS = Array.from({ length: 21 }, (_, i) => i / 20);

// Whether enough of the element is showing: the asked-for share of it, but never more than 40% of the screen's height. A picture taller than the screen (or only a little shorter) cannot show 25% or
// 30% of itself at once on a small phone, and used to stay blank until the reader scrolled well past its top.
export function enough(entry, threshold) {
  if (entry.intersectionRatio >= threshold) return true;
  const screen = entry.rootBounds?.height ?? (typeof window !== "undefined" ? window.innerHeight : 800);
  return entry.intersectionRect.height >= Math.min(entry.boundingClientRect.height * threshold, screen * 0.4);
}

export function useInView(threshold = 0.12) {
  const [seen, setSeen] = useState(false);
  const ref = useCallback((node) => {
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    // The observer is asked about every 5%, so that a tall picture (a list of 22 cards on a phone is 4,000 px, and a quarter of it can never show at once) is told as it scrolls in; see `enough`.
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting && enough(e, threshold))) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: STEPS, rootMargin: "0px 0px -6% 0px" });
    io.observe(node);
  }, [threshold]);
  return [ref, seen];
}
