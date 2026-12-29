// The pages torn off one of the "Changing soon" calendars (see lib/pagePeel.js). Drawn over the finished date and removed once they have gone.
import { useLayoutEffect, useRef, useState } from "react";
import { playPages } from "../lib/pagePeel";
import { dateParts } from "../lib/dateParts";

const still = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function CalendarPages({ dates, colour, seen, order = 0 }) {
  const ref = useRef(null);
  const [done, setDone] = useState(still);
  const list = dates.join();

  useLayoutEffect(() => {
    if (done || !list) return undefined;
    return playPages(ref.current, { pages: list.split(",").map(dateParts), colour, start: seen ? 650 + order * 130 : null, onDone: () => setDone(true) });
  }, [list, colour, seen, order, done]);

  return done || !list ? null : <span ref={ref} className="soon-pages" />;
}
