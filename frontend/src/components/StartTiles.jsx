/** @jsxImportSource react */
// The front page's "What you can do here": eight ways in, each with a small moving picture of what it does (StartArt.jsx, loaded just after). The pictures only
// run while the boxes are on screen.
import { useEffect, useRef, useState, lazy, Suspense } from "react";
import "./starttiles.css";

// the pictures are decoration: if their file cannot be fetched the boxes simply go without them
const StartArt = lazy(() => import("./StartArt").catch(() => ({ default: () => null })));

// each icon is an outline over a soft fill of the same shape
const ICONS = {
  myMP: ["M12 21.500s7-6.200 7-12a7 7 0 1 0-14 0c0 5.800 7 12 7 12Z", "M12 12a2.600 2.600 0 1 0 0-5.200 2.600 2.600 0 0 0 0 5.200Z"],
  followTheMoney: ["M10.500 18a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15Z", "m16 16 5 5M12.800 8c-.4-.9-1.2-1.4-2.200-1.400-1.400 0-2.200.9-2.200 2.200v4.600h4.800M7.600 11h3.600"],
  voting: ["M6 3h8l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z", "M14 3v5h5M8.500 14.500l2.300 2.300 4.700-4.800"],
  answers: ["M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", "M9.800 8.700c.2-1.2 1.100-1.900 2.300-1.900 1.300 0 2.200.8 2.200 1.900 0 1.600-2.200 1.600-2.200 3.100M12.100 14.300h.01"],
  economy: ["M3.500 12.500h4v8.500h-4zM10 8h4v13h-4zM16.500 3h4v18h-4z", "M2.500 21h19"],
  marginals: ["M3 17a9 9 0 0 1 18 0v1H3Z", "m12 17 4-5.500"],
  indicators: ["M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17Z", "M4.200 8.500A8.500 8.500 0 1 1 3.500 12M3.800 4.500v4.200H8M12 7.500V12l3.200 2"],
  glossary: ["M4 5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2Z", "M4 20a2 2 0 0 0 2 2h14v-4M9 8h7M9 12h4"],
};
const Glyph = ({ name }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[name][0]} fill="currentColor" fillOpacity="0.28" />
    <path d={ICONS[name][1]} />
  </svg>
);

const FEATURES = [
  { key: "myMP", to: "myArea", label: "Find your MP", line: "Put in your postcode to see your MP, your council and your next vote.", color: "#2459E0" },
  { key: "followTheMoney", to: "donors", label: "Follow the money", line: "See who funds MPs: the industries and the donors that give the most.", color: "#EA5B12" },
  { key: "voting", label: "Understand the bills", line: "Plain-English guides to the laws being debated, and how MPs voted.", color: "#7C3AED" },
  { key: "answers", label: "Ask a question", line: "Why is housing so expensive? Get a short answer, the latest figures and what each party says.", color: "#0B84D8" },
  { key: "economy", label: "See the numbers", line: "Prices, jobs, housing, crime and more, in charts you can actually read.", color: "#0C8F8A" },
  { key: "marginals", to: "constituency", label: "Check your seat", line: "Find your seat on the map: how it voted and how safe it is.", color: "#DB2F3B" },
  { key: "indicators", label: "Compare over time", line: "Pick any figures and watch how they moved under each government.", color: "#178A4E" },
  { key: "glossary", label: "Learn the language", line: "A jargon buster for the words used in politics and the news.", color: "#CF2E7D" },
];

export default function StartTiles({ onNavigate }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !ref.current) return undefined;
    const seen = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: "60px" });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, []);
  const open = (e, to) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate?.(to);
  };
  return (
    <div ref={ref} className={live ? "way-grid is-live" : "way-grid"}>
      {/* real links, so pointing at or touching a box starts fetching its page, and it can be opened in a new tab */}
      {FEATURES.map((f, i) => (
        <a key={f.key} href={`/${f.to ?? f.key}`} className="way-tile" onClick={(e) => open(e, f.to ?? f.key)} style={{ "--f": f.color, "--i": i }}>
          <span className="way-art" aria-hidden="true"><span className="way-stage"><Suspense fallback={null}><StartArt kind={f.key} /></Suspense></span></span>
          <span className="way-body">
            <span className="way-title"><span className="way-icon" aria-hidden="true"><Glyph name={f.key} /></span>{f.label}</span>
            <span className="way-line">{f.line}</span>
          </span>
          <span className="way-go" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg></span>
        </a>
      ))}
    </div>
  );
}
