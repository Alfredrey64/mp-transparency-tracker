/** @jsxImportSource react */
// The moving pictures on the front page's eight ways in. They are ordinary page elements moved with CSS (not shapes inside a drawing, which Safari places wrongly
// when the page is magnified), and are loaded after the boxes themselves, whose picture windows are a fixed height so nothing shifts when they arrive.
import "./startart.css";

const times = (n) => Array.from({ length: n }, (_, i) => i);

// a honeycomb of five rows whose middle seat sits exactly at (100, 52), where the pin points
const MapArt = () => (
  <span className="way-scene way-map">
    {[5, 6, 7, 6, 5].map((count, row) => times(count).map((i) => <i key={`${row}-${i}`} data-you={row === 2 && i === 3 ? "1" : undefined} style={{ left: 101 - count * 8 + i * 16, top: 16 + row * 14 }} />))}
    <b className="way-ring" />
    <b className="way-pin"><i /></b>
  </span>
);

const Company = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16" fill="currentColor" fillOpacity="0.16" />
    <path d="M14 10h5a1 1 0 0 1 1 1v10M2.500 21h19" />
    <path d="M7.200 8h.01M10.800 8h.01M7.200 11.500h.01M10.800 11.500h.01M17 14h.01M17 17.500h.01" strokeWidth="2.400" />
    <path d="M7.500 21v-4.500h3V21" />
  </svg>
);

const Member = () => (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="7.5" r="4.3" />
    <path d="M3.500 21c0-4.400 3.800-7.300 8.500-7.300s8.500 2.900 8.500 7.300a.6.6 0 0 1-.6.600H4.100a.6.6 0 0 1-.6-.6Z" />
  </svg>
);

const MoneyArt = () => (
  <span className="way-scene way-money">
    <span className="way-end" data-side="from"><Company /></span>
    <span className="way-path" />
    {times(3).map((i) => <span key={i} className="way-coin" style={{ "--n": i }}>£</span>)}
    <span className="way-end" data-side="to"><Member /></span>
  </span>
);

const BillArt = () => (
  <span className="way-scene way-bill">
    <span className="way-paper">{times(4).map((i) => <i key={i} style={{ "--n": i }} />)}</span>
    <span className="way-steps">{times(5).map((i) => <i key={i} style={{ "--n": i }} />)}</span>
    <span className="way-tick">✓</span>
  </span>
);

const AskArt = () => (
  <span className="way-scene way-ask">
    <span className="way-q">Why?</span>
    <span className="way-a"><span className="way-dots"><i /><i /><i /></span><span className="way-lines"><i /><i /><i /></span></span>
  </span>
);

const NumbersArt = () => (
  <span className="way-scene way-nums">
    {[38, 52, 44, 66, 58, 82].map((h, i) => <i key={i} style={{ "--h": `${h}px`, "--n": i }} />)}
    <span className="way-trend"><svg width="160" height="92" viewBox="0 0 160 92" fill="none"><path d="M6 70 L34 54 L62 62 L90 36 L118 44 L150 14" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="150" cy="14" r="5" fill="currentColor" /></svg></span>
  </span>
);

const SeatArt = () => (
  <span className="way-scene way-seat">
    <span className="way-dial" />
    <span className="way-needle" />
    <span className="way-hub" />
  </span>
);

const CompareArt = () => (
  <span className="way-scene way-compare">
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
  <span className="way-scene way-words">
    {[["Whip", "keeps MPs in line"], ["Hansard", "the written record"], ["Division", "a counted vote"]].map(([word, means], i) => (
      <span key={word} className="way-card" style={{ "--n": i }}><b>{word}</b><small>{means}</small></span>
    ))}
  </span>
);

const SCENES = { myMP: MapArt, followTheMoney: MoneyArt, voting: BillArt, answers: AskArt, economy: NumbersArt, marginals: SeatArt, indicators: CompareArt, glossary: WordArt };

export default function StartArt({ kind }) {
  const Scene = SCENES[kind];
  return <Scene />;
}
