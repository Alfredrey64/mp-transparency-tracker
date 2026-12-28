// The pages torn off one of the "Changing soon" calendars (see lib/pagePeel.js). Drawn over the finished date and removed once they have gone.
import { useLayoutEffect, useRef, useState } from "react";
import { playPages } from "../lib/pagePeel";

const month = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });
const still = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function CalendarPages({ dates, colour, seen, order = 0 }) {
  const ref = useRef(null);
  const [done, setDone] = useState(still);
  const list = dates.join();

  useLayoutEffect(() => {
    if (done || !list) return undefined;
    const pages = list.split(",").map((d) => ({ month: month(d), day: String(Number(d.slice(8))) }));
    return playPages(ref.current, { pages, colour, start: seen ? 650 + order * 130 : null, onDone: () => setDone(true) });
  }, [list, colour, seen, order, done]);

  return done || !list ? null : <canvas ref={ref} className="soon-pages" />;
}
