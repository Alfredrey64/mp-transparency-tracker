/** @jsxImportSource react */
// The flags of Scotland and Wales, and the Ulster Banner (the flag most often used for Northern Ireland, which has no official flag of its own), as drawings that fill the
// box they are given. The dragon is the public-domain artwork of the flag of Wales, simplified to its solid parts. The .m-flag-edge line is styled where each is used.
import { WALES_DRAGON, WALES_TONGUE, WALES_VIEW } from "./flagArt";

export default function NationFlag({ kind, ...box }) {
  if (kind === "W") {
    return (
      <svg {...box} viewBox={`0 0 ${WALES_VIEW[0]} ${WALES_VIEW[1]}`}>
        <rect width="800" height="240" fill="#fff" /><rect y="240" width="800" height="240" fill="#00B140" />
        {WALES_DRAGON.map((d, i) => <path key={i} d={d} fill="#D2232A" />)}
        <path d={WALES_TONGUE} fill="none" stroke="#fff" strokeWidth="9" />
        <rect width="800" height="480" fill="none" className="m-flag-edge" strokeWidth="14" />
      </svg>
    );
  }
  if (kind === "S") {
    return (
      <svg {...box} viewBox="0 0 800 480">
        <rect width="800" height="480" fill="#0065BD" />
        <path d="M0 0L800 480M800 0L0 480" stroke="#fff" strokeWidth="96" />
        <rect width="800" height="480" fill="none" className="m-flag-edge" strokeWidth="14" />
      </svg>
    );
  }
  return (
    <svg {...box} viewBox="0 0 600 300">
      <rect width="600" height="300" fill="#fff" />
      <rect y="120" width="600" height="60" fill="#C8102E" /><rect x="270" width="60" height="300" fill="#C8102E" />
      <path d="M300 49.9l-19.3 40.1-44.3-3.4 25 36.7-25 36.7 44.3-3.4 19.3 40.1 19.3-40.1 44.3 3.4-25-36.7 25-36.7-44.3 3.4z" transform="translate(0 33)" fill="#fff" stroke="#C8102E" strokeWidth="5" strokeLinejoin="round" />
      <g fill="#C8102E"><rect x="278" y="150" width="44" height="40" rx="12" /><rect x="279" y="118" width="9" height="42" rx="4.5" /><rect x="290.5" y="112" width="9" height="46" rx="4.5" /><rect x="302" y="112" width="9" height="46" rx="4.5" /><rect x="313.5" y="118" width="9" height="42" rx="4.5" /><rect x="262" y="148" width="26" height="10" rx="5" transform="rotate(-30 275 153)" /></g>
      <g fill="#E8B730" stroke="#8A6A12" strokeWidth="3"><path d="M270 66V38l15 13 15-20 15 20 15-13v28z" /><rect x="270" y="64" width="60" height="9" rx="2" /><rect x="296.5" y="14" width="7" height="18" /><rect x="291" y="19" width="18" height="6" /></g>
      <rect width="600" height="300" fill="none" className="m-flag-edge" strokeWidth="10" />
    </svg>
  );
}
