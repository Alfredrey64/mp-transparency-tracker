/** @jsxImportSource react */
import "./groupart.css";

// The banner over each kind of outlet carries one picture of what sets that kind apart:
//   broadcasters    a balance that settles level with a view in each pan, for the legal duty to be fair
//   newspapers      one photograph on three front pages, each leaning its own way under its own headline
//   specialists     a claim on paper with a glass passing over it, then marked checked or still in question, beside the clock tower
//   party sites     a rosette worn openly and a megaphone, for saying whose side they are on
// The pictures are plain page elements moved with CSS, not shapes moved inside one drawing, which Safari places wrongly when the page is magnified. Decoration only.

const Pan = ({ side, fill }) => (
  <span className="ga-pan" data-side={side}>
    <svg width="64" height="56" viewBox="0 0 64 56" fill="none">
      <path d="M32 1 7 44M32 1l25 43" stroke="#fff" strokeOpacity="0.7" strokeWidth="1.400" />
      <path d="M17 23h30a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H29l-7 5v-5h-5a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5Z" fill={fill} />
      <path d="M19 29h26M19 34.500h17" stroke="#0c1730" strokeOpacity="0.55" strokeWidth="2.200" strokeLinecap="round" />
      <path d="M3 45h58c-3 6-15 9-29 9S6 51 3 45Z" fill="#fff" />
    </svg>
  </span>
);

const Balance = () => (
  <>
    <i className="ga-post" />
    <i className="ga-foot" />
    <i className="ga-beam" />
    <i className="ga-pivot" />
    <Pan side="left" fill="#ffc53d" />
    <Pan side="right" fill="#7cc4ff" />
  </>
);

const PAGES = [["left", "#e5484d"], ["mid", "#2f80ed"], ["right", "#e8940c"]];
const FrontPages = () => PAGES.map(([at, ink]) => (
  <span key={at} className="ga-page" data-at={at} style={{ "--ink": ink }}>
    <i className="ga-mast" />
    <svg width="48" height="24" viewBox="0 0 48 24">
      <rect width="48" height="24" rx="2.500" fill="#cfe0f5" />
      <circle cx="35" cy="8" r="4" fill="#fff" />
      <path d="M0 24 14 10l9 8 7-5 18 11Z" fill="#6f8fb8" />
    </svg>
    <i className="ga-head" />
    <i className="ga-head" />
    <i className="ga-text" />
    <i className="ga-text" />
  </span>
));

const Verdict = ({ kind }) => (
  <span className="ga-verdict" data-kind={kind}>
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" stroke="#0c1730" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      {kind === "yes" ? <path d="m8 14.500 4 4 8-9" /> : <><path d="M10.500 10.500a3.500 3.500 0 1 1 5 3.200c-1 .500-1.500 1.200-1.500 2.300" /><path d="M14 20.500v.100" /></>}
    </svg>
  </span>
);

const Checking = () => (
  <>
    <span className="ga-tower">
      <svg width="30" height="82" viewBox="0 0 30 82" fill="#fff">
        <path d="M15 0 17 12h-4ZM9 26l6-14 6 14ZM7 26h16v22H7ZM9 48h12v30H9ZM5 78h20v4H5Z" />
        <circle cx="15" cy="37" r="6" fill="#2b2560" />
        <path d="M15 33.500V37l2.500 1.500M12.500 54v18M17.500 54v18" stroke="#fff" strokeWidth="1.300" fill="none" />
        <path d="M12.500 54v18M17.500 54v18" stroke="#2b2560" strokeWidth="1.300" fill="none" />
      </svg>
    </span>
    <span className="ga-sheet"><i /><i /><i className="ga-claim" /><i /><i /></span>
    <span className="ga-glass">
      <svg width="52" height="52" viewBox="0 0 52 52" fill="none">
        <circle cx="21" cy="21" r="16" fill="#fff" fillOpacity="0.28" stroke="#ffc53d" strokeWidth="4" />
        <path d="m33 33 13 13" stroke="#ffc53d" strokeWidth="6" strokeLinecap="round" />
        <path d="M11 17c2-5 6-7 10-7" stroke="#fff" strokeWidth="2.400" strokeLinecap="round" />
      </svg>
    </span>
    <Verdict kind="yes" />
    <Verdict kind="ask" />
  </>
);

const Colours = () => (
  <>
    <span className="ga-rosette">
      <svg width="62" height="86" viewBox="0 0 62 86" fill="none">
        <path d="M22 44 12 82l11-6 7 9 5-40ZM40 44l10 38-11-6-7 9-5-40Z" fill="#ff8a75" />
        <path d="m31 2 6 5 8-1 3 7 7 3-1 8 5 6-5 6 1 8-7 3-3 7-8-1-6 5-6-5-8 1-3-7-7-3 1-8-5-6 5-6-1-8 7-3 3-7 8 1Z" fill="#ffc53d" />
        <circle cx="31" cy="30" r="17" fill="#fff" />
        <path d="m31 20 3 6.500 7 .700-5.300 4.700 1.600 7L31 35.300l-6.300 3.600 1.600-7-5.300-4.700 7-.700Z" fill="#a5451d" />
      </svg>
    </span>
    <span className="ga-horn">
      <svg width="70" height="62" viewBox="0 0 70 62" fill="none">
        <path d="M6 22h14l36-20v52L20 36H6a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4Z" fill="#fff" />
        <path d="M14 36h11l4 21a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-2.500Z" fill="#fff" fillOpacity="0.8" />
        <rect x="55" width="7" height="56" rx="3.500" fill="#ffc53d" />
      </svg>
    </span>
    {[0, 1, 2].map((i) => <i key={i} className="ga-wave" style={{ "--n": i }} />)}
  </>
);

const PICTURES = { broadcast: Balance, papers: FrontPages, specialist: Checking, party: Colours };

export default function GroupArt({ group }) {
  const Picture = PICTURES[group];
  return (
    <span className="ga" aria-hidden="true">
      <span className="ga-stage" data-of={group}><Picture /></span>
    </span>
  );
}
