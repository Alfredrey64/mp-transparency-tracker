/** @jsxImportSource react */
// The front page's "What you can do here": eight ways in, each with a small moving picture of what it does. The pictures are ordinary page elements moved with
// CSS (not shapes inside a drawing, which Safari places wrongly when the page is magnified), and they only run while the boxes are on screen.
import { useEffect, useRef, useState } from "react";
import { IconSearch, IconBills, IconTrend, IconAsk, IconPin, IconSwing, IconCompareTime, IconGlossary } from "./icons";
import "./starttiles.css";

const times = (n) => Array.from({ length: n }, (_, i) => i);

// each picture is drawn on a stage 200 by 104, which shrinks to fit a narrow box
const MapArt = () => (
  <span className="way-map">
    {[[2, 4], [1, 6], [0, 7], [1, 6], [2, 4]].map(([start, count], row) => times(count).map((i) => <i key={`${row}-${i}`} style={{ left: 40 + (start + i) * 17 - row, top: 10 + row * 17 }} />))}
    <b className="way-ring" />
    <b className="way-pin"><i /></b>
  </span>
);

const MoneyArt = () => (
  <span className="way-money">
    <span className="way-end" data-side="from"><i /><i /><i /></span>
    <span className="way-path" />
    {times(3).map((i) => <span key={i} className="way-coin" style={{ "--n": i }}>£</span>)}
    <span className="way-end" data-side="to"><i /><i /></span>
  </span>
);

const BillArt = () => (
  <span className="way-bill">
    <span className="way-paper">{times(4).map((i) => <i key={i} style={{ "--n": i }} />)}</span>
    <span className="way-steps">{times(5).map((i) => <i key={i} style={{ "--n": i }} />)}</span>
    <span className="way-tick">✓</span>
  </span>
);

const AskArt = () => (
  <span className="way-ask">
    <span className="way-q">Why?</span>
    <span className="way-a"><span className="way-dots"><i /><i /><i /></span><span className="way-lines"><i /><i /><i /></span></span>
  </span>
);

const NumbersArt = () => (
  <span className="way-nums">
    {[38, 52, 44, 66, 58, 82].map((h, i) => <i key={i} style={{ "--h": `${h}px`, "--n": i }} />)}
    <span className="way-trend"><svg width="160" height="92" viewBox="0 0 160 92" fill="none"><path d="M6 70 L34 54 L62 62 L90 36 L118 44 L150 14" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="150" cy="14" r="5" fill="currentColor" /></svg></span>
  </span>
);

const SeatArt = () => (
  <span className="way-seat">
    <span className="way-dial" />
    <span className="way-needle" />
    <span className="way-hub" />
  </span>
);

const CompareArt = () => (
  <span className="way-compare">
    <span className="way-bands"><i /><i /><i /></span>
    <span className="way-drawn">
      <svg width="176" height="88" viewBox="0 0 176 88" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3.5">
        <path d="M4 66 C30 60 38 30 62 36 S100 62 124 44 S158 18 172 14" stroke="#fff" />
        <path d="M4 38 C28 46 46 68 70 62 S108 26 130 32 S160 56 172 60" stroke="#FFE08A" />
      </svg>
    </span>
  </span>
);

const WordArt = () => (
  <span className="way-words">
    {[["Whip", "keeps MPs in line"], ["Hansard", "the written record"], ["Division", "a counted vote"]].map(([word, means], i) => (
      <span key={word} className="way-card" style={{ "--n": i }}><b>{word}</b><small>{means}</small></span>
    ))}
  </span>
);

const FEATURES = [
  { key: "myMP", label: "Find your MP", line: "See who represents you, how they vote and what they have declared.", icon: IconPin, color: "#1E4FB8", Art: MapArt },
  { key: "followTheMoney", label: "Follow the money", line: "Trace a donor to every MP and party they have given money to.", icon: IconSearch, color: "#D9531C", Art: MoneyArt },
  { key: "voting", label: "Understand the bills", line: "Plain-English guides to the laws being debated, and how MPs voted.", icon: IconBills, color: "#8A3DD1", Art: BillArt },
  { key: "answers", label: "Ask a question", line: "Why is housing so expensive? Get a short answer, the latest figures and what each party says.", icon: IconAsk, color: "#2068CF", Art: AskArt },
  { key: "economy", label: "See the numbers", line: "Prices, jobs, housing, crime and more, in charts you can actually read.", icon: IconTrend, color: "#0B7F8A", Art: NumbersArt },
  { key: "marginals", label: "Check your seat", line: "How close your seat was at the last election, and what could flip it.", icon: IconSwing, color: "#C9343A", Art: SeatArt },
  { key: "indicators", label: "Compare over time", line: "Pick any figures and watch how they moved under each government.", icon: IconCompareTime, color: "#96690B", Art: CompareArt },
  { key: "glossary", label: "Learn the language", line: "A jargon buster for the words used in politics and the news.", icon: IconGlossary, color: "#A8336F", Art: WordArt },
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
  return (
    <div ref={ref} className={live ? "way-grid is-live" : "way-grid"}>
      {FEATURES.map((f, i) => (
        <button key={f.key} type="button" className="way-tile" onClick={() => onNavigate?.(f.key)} style={{ "--f": f.color, "--i": i }}>
          <span className="way-art" aria-hidden="true"><span className="way-stage"><f.Art /></span></span>
          <span className="way-body">
            <span className="way-title"><span className="way-icon" aria-hidden="true"><f.icon size={18} /></span>{f.label}</span>
            <span className="way-line">{f.line}</span>
          </span>
          <span className="way-go" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12h15M13 6l6 6-6 6" /></svg></span>
        </button>
      ))}
    </div>
  );
}
