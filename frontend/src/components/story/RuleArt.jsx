// A small moving scene for each rule of the Broadcasting Code, drawn in the card's colour. The pieces are ordinary page elements moved with CSS (not shapes inside
// a drawing, which Safari places wrongly when the page is magnified), on a stage 220 by 112 whose middle is (110, 56).
import "./ruleart.css";

const times = (n) => Array.from({ length: n }, (_, i) => i);

const Person = ({ size = 34 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="7.5" r="4.6" />
    <path d="M3 22c0-5 4-7.8 9-7.8s9 2.8 9 7.8Z" />
  </svg>
);

const Tick = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
);

const SCENES = {
  // two voices on a balance that rocks and comes level
  balance: (
    <span className="rs rs-bal">
      <i className="rs-post" />
      <i className="rs-foot" />
      <i className="rs-beam" />
      {["l", "r"].map((side) => (
        <span key={side} className="rs-pan" data-side={side}>
          <i className="rs-cord" />
          <span className="rs-voice"><i /><i /></span>
          <i className="rs-dish" />
        </span>
      ))}
      <i className="rs-knob" />
    </span>
  ),
  // a script read line by line under a glass, each line ticked
  check: (
    <span className="rs rs-chk">
      <span className="rs-sheet">{times(4).map((i) => <span key={i} style={{ "--n": i }}><i /><b><Tick /></b></span>)}</span>
      <span className="rs-glass"><i /></span>
    </span>
  ),
  // the news desk on air, and the party rosette kept off it
  desk: (
    <span className="rs rs-desk">
      <span className="rs-tv">
        <span className="rs-live">ON AIR</span>
        <span className="rs-reader"><Person size={44} /></span>
        <span className="rs-table" />
        <span className="rs-ticker"><span>{times(10).map((i) => <i key={i} />)}</span></span>
      </span>
      <span className="rs-no">
        <svg width="34" height="44" viewBox="0 0 34 44">
          <path d="M11 24 6 42l7-3 4 5 2-18ZM23 24l5 18-7-3-4 5-2-18Z" fill="currentColor" />
          <circle cx="17" cy="16" r="14" fill="currentColor" />
          <circle cx="17" cy="16" r="6" fill="#fff" />
        </svg>
        <i />
      </span>
    </span>
  ),
  // the criticism, then the reply
  reply: (
    <span className="rs rs-say">
      <span className="rs-who rs-who-a"><Person size={20} /></span>
      <span className="rs-bubble rs-first"><i /><i /><i /></span>
      <span className="rs-bubble rs-second"><span className="rs-dots"><i /><i /><i /></span><span className="rs-lines"><i /><i /></span></span>
      <span className="rs-who rs-who-b"><Person size={20} /></span>
    </span>
  ),
  // ballot papers going into the box, with more than one side flying its flag
  ballot: (
    <span className="rs rs-box">
      <span className="rs-flag" data-side="l"><i /></span>
      <span className="rs-flag" data-side="r"><i /></span>
      <span className="rs-mouth"><span className="rs-paper"><b><Tick /></b></span></span>
      <span className="rs-urn"><i /><span /></span>
    </span>
  ),
};

export default function RuleArt({ kind }) {
  return <span className="rs-art" aria-hidden="true">{SCENES[kind]}</span>;
}
