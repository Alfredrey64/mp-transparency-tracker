import { useId, useState } from "react";

export function IconHome({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5.5 10v9a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-9" />
    </svg>
  );
}

export function IconFlow({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5" cy="6" r="2.2" />
      <circle cx="19" cy="6" r="2.2" />
      <circle cx="12" cy="18" r="2.2" />
      <path d="M7 7.2 12 15.8M17 7.2 12 15.8" />
    </svg>
  );
}

// A screen with a play mark: watching the Commons.
export function IconWatch({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="13" rx="2.5" />
      <path d="M10 8v5l4.5-2.5zM8 21h8" />
    </svg>
  );
}

export function IconCalculator({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="5" y="3" width="14" height="18" rx="2.5" />
      <path d="M8.5 7.5h7" />
      <path d="M8.6 12h.01M12 12h.01M15.4 12h.01M8.6 15.5h.01M12 15.5h.01M15.4 15.5h.01" strokeWidth="2.4" />
    </svg>
  );
}

export function IconCoin({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.7 15.8V9.9c0-1.6 1.1-2.7 2.5-2.7 1.2 0 2.1.6 2.4 1.7M8.7 12.5h4.6M8.3 15.8h6.6" />
    </svg>
  );
}

export function IconVote({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" />
      <path d="m8.4 9 1.7 1.7 3.3-3.6" />
      <path d="M8.5 14.2h7M8.5 17.2h4.5" />
    </svg>
  );
}

export function IconGroup({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8" r="3" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M3 19.5c.5-3.2 2.7-5 5.5-5s5 1.8 5.5 5" />
      <path d="M14.5 14.8c2.2.2 3.9 1.8 4.3 4.7" />
    </svg>
  );
}

export function IconInfluence({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8.5" cy="8" r="3" />
      <path d="M3 19.5c.4-3.4 2.5-5.3 5.5-5.3 1 0 1.9.2 2.7.6" />
      <circle cx="17.5" cy="17" r="4.6" />
      <path transform="translate(12.63 12.17) scale(.42)" strokeWidth="4" d="M9.7 15.8V9.9c0-1.6 1.1-2.7 2.5-2.7 1.2 0 2.1.6 2.4 1.7M8.7 12.5h4.6M8.3 15.8h6.6" />
    </svg>
  );
}

export function IconSettings({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20" />
      <circle cx="15" cy="7" r="2.3" />
      <circle cx="9" cy="17" r="2.3" />
    </svg>
  );
}

export function IconManifesto({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 3.5h9a1 1 0 0 1 1 1V19l-2.5-1.5L11.5 19 9 17.5 6.5 19V4.5a1 1 0 0 1 1-1Z" />
      <path d="M9 8h5M9 11h5" />
    </svg>
  );
}

export function IconTracker({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="0.8" fill="currentColor" />
    </svg>
  );
}

export function IconBills({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3.5h9.5L19 7v13.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-16a1 1 0 0 1 1-1Z" />
      <path d="M15 3.5V7h4" />
      <path d="M8.5 12h7M8.5 15h7M8.5 18h4.5" />
    </svg>
  );
}

export function IconBriefcase({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="7.5" width="18" height="12" rx="1.5" />
      <path d="M8.5 7.5V6a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 6v1.5" />
      <path d="M3 12.5h18" />
    </svg>
  );
}

export function IconMethodology({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {/* the board's top edge breaks where the clip sits on it, and the clip rises just above the edge */}
      <path d="M8 6H6.3a1.8 1.8 0 0 0-1.8 1.8v11.4A1.8 1.8 0 0 0 6.3 21h11.4a1.8 1.8 0 0 0 1.8-1.8V7.800A1.8 1.8 0 0 0 17.700 6H16" />
      <rect x="8" y="3.5" width="8" height="4" rx="1.2" />
      <path d="m8.3 13 2 2 4.4-4.6" />
      <path d="M8.3 17.3h7.4" />
    </svg>
  );
}

export function IconGlossary({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H18a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6.5A1.5 1.5 0 0 1 5 19.5v-15Z" />
      <path d="M5 17.5h13" />
      <path d="M8.5 8h7M8.5 11h4.5" />
    </svg>
  );
}

export function IconHistory({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12a8 8 0 1 1 2.5 5.8" />
      <path d="M4 12V7M4 12h5" />
      <path d="M12 8v4.5l3 2" />
    </svg>
  );
}

export function IconDevolved({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5 9 4l6 2 5-1.5v14L14 20l-6-2-4 1.5v-14Z" />
      <path d="M9 4v14M15 6v14" />
    </svg>
  );
}

export function IconFormerMP({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="8" r="3.2" />
      <path d="M4 19.5c.5-3.2 2.7-5 6-5s5.5 1.8 6 5" />
      <path d="M16.5 8.5h5M19.5 5.5l2.5 3-2.5 3" />
    </svg>
  );
}

export function IconBudget({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v9l7.8 4.5" />
      <path d="M12 3a9 9 0 1 0 9 9h-9Z" />
    </svg>
  );
}

export function IconPartyFinance({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6.5" width="18" height="11" rx="1.8" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6.5 12h.01M17.5 12h.01" />
    </svg>
  );
}

export function IconByElection({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="5.5" width="16" height="14.5" rx="2" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
      <path d="m9 15 2 2 4-4" />
    </svg>
  );
}

export function IconCabinet({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 9.5V8A1.5 1.5 0 0 1 5 6.5h14A1.5 1.5 0 0 1 20.5 8v1.5" />
      <path d="M3.5 9.5h17v9.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5Z" />
      <path d="M10.2 9.5v3.8h3.6V9.5" />
    </svg>
  );
}

export function IconTimeline({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="5" r="1.8" />
      <circle cx="6" cy="12" r="1.8" />
      <circle cx="6" cy="19" r="1.8" />
      <path d="M6 6.8v3.4M6 13.8v3.4M10.5 5H20M10.5 12H20M10.5 19h6" />
    </svg>
  );
}

export function IconStar({ size = 17, filled = false }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 3.5 2.6 5.6 6 0.7-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6-4.4-4.2 6-0.7Z" />
    </svg>
  );
}

export function IconSearch({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="19.5" y1="19.5" x2="15.3" y2="15.3" />
    </svg>
  );
}

// The Victoria Tower, the Lords' end of the Palace of Westminster: a square tower with a pointed roof, a flag and tall windows.
export function IconLords({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1.8v3" />
      <path d="M12 2.2h2.8l-.9 1 .9 1H12" />
      <path d="M8.6 9.2 12 4.8l3.4 4.4" />
      <path d="M8 9.2h8v12H8Z" />
      <path d="M5.5 21.2h13" />
      <path d="M10.4 18v-3.6a1.6 1.6 0 0 1 3.2 0V18" />
      <path d="M10.4 12.2V11M13.6 12.2V11" />
    </svg>
  );
}

export function IconPetition({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 3h9l4 4v14H6Z" />
      <path d="M15 3v4h4" />
      <line x1="9" y1="11" x2="15" y2="11" />
      <line x1="9" y1="14.5" x2="15" y2="14.5" />
      <path d="M9 18.5c1.2-1.4 2.4-1.4 3.5 0" />
    </svg>
  );
}

export function IconCompass({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5 13 13l-4.5 2.5L11 11z" />
    </svg>
  );
}

export function IconEconomy({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V12M9.3 20V8M14.6 20V14M20 20V4" />
    </svg>
  );
}

export function IconHealth({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v9M7.5 12h9" />
    </svg>
  );
}

export function IconMigration({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12h11" />
      <path d="M10 7.2 15 12l-5 4.8" />
      <path d="M19 5v14" />
    </svg>
  );
}

export function IconLeaf({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 19c-2-7 2-14 12-14 1 7-3 12-9 13-1 .1-2 .5-3 1Z" />
      <path d="M8 18c2-3 5-6 9-9" />
    </svg>
  );
}

export function IconGlobe({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3c2.5 2.5 2.5 15.5 0 18M12 3c-2.5 2.5-2.5 15.5 0 18" />
    </svg>
  );
}

export function IconGavel({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="10.5" y="5" width="10" height="7" rx="1.4" transform="rotate(45 15.5 8.5)" />
      <path d="M13 11 4.5 19.5M12 21h8" />
    </svg>
  );
}

export function IconHeart({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z" />
    </svg>
  );
}

export function IconShield({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.2 19 6v6c0 5-3 8-7 9-4-1-7-4-7-9V6Z" />
    </svg>
  );
}

export function IconFactory({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21V10l5 3.2V10l5 3.2V10l5 3.2V21Z" />
      <path d="M3 21h18" />
    </svg>
  );
}

export function IconHardHat({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 15.5a8 8 0 0 1 16 0Z" />
      <path d="M3.5 15.5h17v2.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z" />
      <path d="M12 9V6" />
    </svg>
  );
}

// The "What's hidden" tile: one white sheet of pleated fabric hung from a rod over the coin that is the money sign. When its menu group opens (or, in the desktop menu, is
// pointed at) the sheet parts down the middle and folds up concertina-fashion at each side, the pleats nearest the middle moving first and pulling the rest after them; the
// bunches are tied back, and the coin turns up between them with a glint. Closing unfolds it again. The motion is in .cu in chrome.css and follows the book mark's.
// The sheet is eight pleats side by side. Each is drawn in the closed position, with the distance it travels (--dx), which side it folds toward (--s) and when it starts.
const SHEET_X = 4.5, SHEET_W = 23, PLEATS = 8, PLEAT_W = SHEET_W / PLEATS, PILE_STEP = 0.95;
const PLEAT = Array.from({ length: PLEATS }, (_, j) => {
  const left = j < PLEATS / 2;
  const k = left ? j : PLEATS - 1 - j; // 0 at the outer edge, 3 beside the middle
  return { j, left, x: SHEET_X + j * PLEAT_W, dx: (left ? -1 : 1) * k * (PLEAT_W - PILE_STEP), s: left ? 1 : -1, open: (3 - k) * 45, shut: k * 40 };
});
function Pleat({ p, id }) {
  const { x, j } = p;
  const w = PLEAT_W + 0.06;
  return (
    <g className={`cu-p ${p.left ? "cu-pl" : "cu-pr"}`} style={{ "--dx": `${p.dx}px`, "--s": p.s, "--o": `${p.open}ms`, "--c": `${p.shut}ms` }}>
      <path d={`M${x} 5.5h${w}V26Q${x + w / 2} 28.4 ${x} 26Z`} fill="#fff" />
      <path d={`M${x} 5.5h${w}V26Q${x + w / 2} 28.4 ${x} 26Z`} fill={`url(#${id}${j % 2 ? "b" : "a"})`} />
      <path d={`M${x} 8.6V26`} stroke="#000" strokeOpacity=".2" strokeWidth=".7" strokeLinecap="round" />
      <path d={`M${x} 8.6h${w}`} stroke="#FFB84D" strokeWidth="1.1" />
      <path d={`M${x + w / 2} 6.2v1.4`} stroke="#000" strokeOpacity=".2" strokeWidth=".8" strokeLinecap="round" />
    </g>
  );
}
// The gold tie that holds a gathered drape, with its tassel. x is the tie's centre.
const Tie = ({ x, cls }) => (
  <g className={`cu-tie ${cls}`}>
    <rect x={x - 2.1} y="15" width="4.2" height="1.7" rx=".85" fill="#FFB84D" />
    <g className="cu-tas"><path d={`M${x} 16.6v3`} stroke="#FFB84D" strokeWidth="1" /><circle cx={x} cy="20.4" r="1.1" fill="#FFB84D" /></g>
  </g>
);
const Spark = ({ x, y, cls }) => <path className={`cu-sp ${cls}`} d={`M${x} ${y - 1.9}L${x + 0.5} ${y - 0.5}L${x + 1.9} ${y}L${x + 0.5} ${y + 0.5}L${x} ${y + 1.9}L${x - 0.5} ${y + 0.5}L${x - 1.9} ${y}L${x - 0.5} ${y - 0.5}Z`} fill="#fff" />;
export function IconCurtain({ size = 17, open }) {
  // "open" is undefined until the curtain has been drawn back once, so the closed curtain on a fresh page does not play the closing motion.
  const [seen, setSeen] = useState(false);
  if (open && !seen) setSeen(true);
  const state = open ? "open" : seen ? "shut" : undefined;
  const id = useId().replace(/:/g, "");
  // The view starts 0.5 above the top so the drawing, which runs from the top of the rod to the bottom of the hem, sits in the middle of the tile.
  return (
    <svg aria-hidden="true" focusable="false" className="cu" data-state={state} width={size} height={size} viewBox="0 -0.5 32 32" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}a`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".16" /><stop offset=".7" stopColor="#000" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}b`} x1="0" x2="1"><stop offset=".3" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".16" /></linearGradient>
      </defs>
      <circle className="cu-glow" cx="16" cy="16" r="7.9" fill="#fff" fillOpacity=".16" />
      <g className="cu-coin">
        <g transform="translate(16 16) scale(0.64) translate(-12 -12)" stroke="#fff" strokeWidth="2.4">
          <circle className="cu-ring" cx="12" cy="12" r="8.5" strokeDasharray="2.8 2.8" />
          <path d="M9.7 15.8V9.9c0-1.6 1.1-2.7 2.5-2.7 1.2 0 2.1.6 2.4 1.7M8.7 12.5h4.6M8.3 15.8h6.6" />
        </g>
      </g>
      {PLEAT.map((p) => <Pleat key={p.j} p={p} id={id} />)}
      <Tie x={6.3} cls="cu-tl" /><Tie x={25.7} cls="cu-tr" />
      <Spark x={22} y={8.6} cls="cu-s1" /><Spark x={10.2} y={24} cls="cu-s2" />
      <path d="M3.4 4.3h25.2" stroke="#fff" strokeWidth="2" />
      <circle cx="3" cy="4.3" r="1.7" fill="#fff" /><circle cx="29" cy="4.3" r="1.7" fill="#fff" />
    </svg>
  );
}

export function IconDoor({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4.5H7A1.5 1.5 0 0 0 5.5 6v12A1.5 1.5 0 0 0 7 19.5h7" />
      <path d="M10 12h10M17 8.5l3.5 3.5-3.5 3.5" />
    </svg>
  );
}

export function IconCommittee({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="4" r="1.6" />
      <circle cx="19.6" cy="9.5" r="1.6" />
      <circle cx="16.7" cy="18.5" r="1.6" />
      <circle cx="7.3" cy="18.5" r="1.6" />
      <circle cx="4.4" cy="9.5" r="1.6" />
    </svg>
  );
}

export function IconCompare({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M5 7 2.5 12.5a2.5 2.5 0 0 0 5 0Z" />
      <path d="M19 7l-2.5 5.5a2.5 2.5 0 0 0 5 0Z" />
    </svg>
  );
}

export function IconMeeting({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="7" cy="8" r="2.6" />
      <circle cx="17" cy="8" r="2.6" />
      <path d="M2.5 19c.4-3.2 2.2-5.2 4.5-5.2M21.5 19c-.4-3.2-2.2-5.2-4.5-5.2" />
      <path d="M9 19h6" />
    </svg>
  );
}

export function IconQuestion({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-4 4v-4H5.5A1.5 1.5 0 0 1 4 16.5Z" />
      <path d="M9.4 8.7a2.6 2.6 0 0 1 5.2 0c0 1.7-2.6 1.9-2.6 3.4" />
      <circle cx="12" cy="14.7" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconPin({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21.5c4-4.2 7-8 7-11.5a7 7 0 1 0-14 0c0 3.5 3 7.3 7 11.5Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function IconBroadcast({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="4" r="1.6" fill="currentColor" stroke="none" />
      <path d="M12 6v15" />
      <path d="M8 21h8" />
      <path d="M8.5 9a5 5 0 0 1 7 0" />
      <path d="M6 6.5a9 9 0 0 1 12 0" />
    </svg>
  );
}

// A complaint: a letter with a warning badge pinned to its corner. The envelope is cut away around the badge (a mask, so it works on any background); the mask id is the same on every
// copy, which is harmless because every copy is identical.
export function IconComplaint({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <mask id="icon-complaint-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <rect width="24" height="24" fill="#fff" />
        <circle cx="18" cy="6.2" r="5.6" fill="#000" />
      </mask>
      <g mask="url(#icon-complaint-cut)">
        <rect x="2.5" y="5.5" width="17" height="14" rx="2.2" />
        <path d="M3.4 7.4 11 13.2l4.2-3.2" />
      </g>
      <circle cx="18" cy="6.2" r="3.9" />
      <path d="M18 4.4v2.2" strokeWidth="1.7" />
      <circle cx="18" cy="8.1" r="0.55" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconBook({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" />
      <path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" />
      {/* Three lines of text on each page, centred on the page itself: the pages run from y 4 to about y 17 at their outer edge, so the lines sit around y 10.5. */}
      <g strokeWidth="1.3" opacity="0.75">
        <path d="M5 7.6h4" />
        <path d="M5 10.6h4" />
        <path d="M5 13.6h2.6" />
        <path d="M15 7.6h4" />
        <path d="M15 10.6h4" />
        <path d="M15 13.6h2.6" />
      </g>
    </svg>
  );
}

// The Ulster Banner — no Unicode flag emoji exists for Northern Ireland
// (there's no ISO 3166-2 regional tag sequence registered for it, unlike
// Scotland/Wales/England), so where the actual flag is wanted rather than
// the Union Flag stand-in, it has to be drawn. A simplified but
// recognisable rendition: the St George's Cross field, the six-pointed
// Star of David outline, the crown, and the Red Hand of Ulster at centre.
export function IconNorthernIreland({ size = 22 }) {
  const w = size * 1.5;
  return (
    <svg aria-hidden="true" focusable="false" width={w} height={size} viewBox="0 0 30 20" style={{ display: "block" }}>
      <rect x="0.5" y="0.5" width="29" height="19" fill="#FFFFFF" stroke="#C9C9C9" strokeWidth="0.5" />
      <rect x="12.5" y="0.5" width="5" height="19" fill="#D0011B" />
      <rect x="0.5" y="7.5" width="29" height="5" fill="#D0011B" />
      <g transform="translate(15 10)">
        <path
          d="M0 -6 L1.4 -2.1 L5.2 -2 L2.2 0.5 L3.3 4.2 L0 2 L-3.3 4.2 L-2.2 0.5 L-5.2 -2 L-1.4 -2.1 Z"
          fill="#FFFFFF"
          stroke="#D0011B"
          strokeWidth="0.6"
        />
        <path d="M-1.8 -8.2 L0 -6.4 L1.8 -8.2 L1.3 -5.6 L0 -5 L-1.3 -5.6 Z" fill="#FFD100" stroke="#B8960C" strokeWidth="0.3" />
        <path
          d="M0.9 1.4c0-1 -0.7-1.6 -0.9-1.6s-0.9 0.6-0.9 1.6c0 0.6 0.3 1 0.3 1.6h1.2c0-0.6 0.3-1 0.3-1.6Z"
          fill="#D0011B"
        />
      </g>
    </svg>
  );
}

export function IconRankings({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21h18" />
      <rect x="4" y="12" width="5" height="9" rx="0.8" />
      <rect x="9.5" y="6" width="5" height="15" rx="0.8" />
      <rect x="15" y="15" width="5" height="6" rx="0.8" />
    </svg>
  );
}

export function IconDarkMoney({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="8.5" strokeDasharray="2.8 2.8" />
      <path d="M9.7 15.8V9.9c0-1.6 1.1-2.7 2.5-2.7 1.2 0 2.1.6 2.4 1.7M8.7 12.5h4.6M8.3 15.8h6.6" />
    </svg>
  );
}

export function IconThinkTank({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6v.3h5.4v-.3c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3Z" />
      <path d="M9.5 18h5M10.3 21h3.4" />
    </svg>
  );
}

export function IconRegister({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="14" rx="1.8" />
      <circle cx="8.5" cy="10.3" r="1.8" />
      <path d="M6 15.3c.5-1.5 1.6-2.3 2.5-2.3s2 .8 2.5 2.3" />
      <path d="M13.5 9.3h4M13.5 12.3h4" />
    </svg>
  );
}

export function IconTransport({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="6" width="18" height="10.5" rx="2.5" />
      <path d="M3 11.5h18" />
      <circle cx="7.5" cy="19" r="1.6" />
      <circle cx="16.5" cy="19" r="1.6" />
    </svg>
  );
}

export function IconChartBars({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20V10" />
      <path d="M10 20V4" />
      <path d="M16 20v-7" />
      <path d="M22 20H2" />
    </svg>
  );
}

export function IconMap({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7 9 4Z" />
      <path d="M9 4v13" />
      <path d="M15 7v13" />
    </svg>
  );
}

export function IconDeprivation({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="13" width="4" height="8" rx="1" />
      <rect x="10" y="8" width="4" height="13" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </svg>
  );
}

export function IconRoute({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="6" cy="19" r="2.2" />
      <circle cx="18" cy="5" r="2.2" />
      <path d="M8.2 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.8" />
    </svg>
  );
}

export function IconTopic({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-4 4v-4H5.5A1.5 1.5 0 0 1 4 16.5Z" />
      <circle cx="11.3" cy="10.2" r="2.8" />
      <path d="m13.4 12.3 2 2" />
    </svg>
  );
}

export function IconSplit({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 21V4" />
      <path d="M3.5 7.5 7 4l3.5 3.5" />
      <path d="M7 17c0-4.5 10-3.5 10-9V4" />
      <path d="M13.5 7.5 17 4l3.5 3.5" />
    </svg>
  );
}

export function IconHexMap({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 3.5 11 5.2v3.4L8 10.3 5 8.6V5.2L8 3.5Z" />
      <path d="M16 3.5 19 5.2v3.4L16 10.3l-3-1.7V5.2L16 3.5Z" />
      <path d="M12 10.5 15 12.2v3.4L12 17.3l-3-1.7v-3.4L12 10.5Z" />
    </svg>
  );
}

export function IconCouncil({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 20.5V11h15v9.5M3.5 20.5h17" />
      <path d="M9.5 11V4.5h5V11" />
      <circle cx="12" cy="7.8" r="1.1" />
      <path d="M10.5 20.5v-4h3v4" />
    </svg>
  );
}

export function IconParliament({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5h17M5 20.5V12h14v8.5" />
      <path d="M9.5 12V8.5L12 3.5l2.5 5V12" />
      <path d="M8.5 15v3M12 15v3M15.5 15v3" />
    </svg>
  );
}

const iconProps = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" };

// The graph on the "Britain in numbers" tile: when its menu group opens, the line grows from where it starts up to where it ends, and the arrowhead lands last (see .tr in chrome.css).
export function IconTrend({ size = 17, open }) {
  return (
    <svg aria-hidden="true" focusable="false" className="tr" data-state={open ? "open" : undefined} width={size} height={size} {...iconProps}>
      <path d="M4 4v15.5h16.5" />
      <path className="tr-line" pathLength="1" d="M7.5 15l3.5-4 3 2.5 5-6.5" />
      <path className="tr-head" d="M16 7h3.5v3.5" />
    </svg>
  );
}

export function IconBasket({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M8 9.5 11 4M16 9.5 13 4" />
      <path d="M3.5 9.5h17l-1.8 9a1.5 1.5 0 0 1-1.5 1.2H6.8a1.5 1.5 0 0 1-1.5-1.2z" />
      <path d="M9.5 13v3.5M12 13v3.5M14.5 13v3.5" />
    </svg>
  );
}

export function IconLedger({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M5 8c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3z" />
      <path d="M5 8v4c0 1.7 3.1 3 7 3s7-1.3 7-3V8" />
      <path d="M5 12v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4" />
    </svg>
  );
}

export function IconAbout({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5" />
      <path d="M12 8h.01" strokeWidth="2.4" />
    </svg>
  );
}

export function IconMail({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2.2" />
      <path d="m4 8 8 5.5L20 8" />
    </svg>
  );
}

export function IconPopulation({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <circle cx="12" cy="8" r="2.6" />
      <path d="M7 19.5c.3-3 2.3-4.8 5-4.8s4.7 1.8 5 4.8" />
      <circle cx="5.2" cy="10.2" r="2" />
      <path d="M2 18.5c.2-2.2 1.7-3.6 3.6-3.6" />
      <circle cx="18.8" cy="10.2" r="2" />
      <path d="M22 18.5c-.2-2.2-1.7-3.6-3.6-3.6" />
    </svg>
  );
}

export function IconHeartbeat({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" />
      <path d="M6.5 13h3l1.4-2.6 2.2 5 1.4-2.4h3" />
    </svg>
  );
}

export function IconHouse({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M3.5 11.5 12 4l8.5 7.5" />
      <path d="M5.5 10v9.5h13V10" />
      <path d="M10 19.5v-5h4v5" />
      <path d="M16.5 7.2V4.5h2v4.4" />
    </svg>
  );
}

export function IconCompareTime({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M4 4v16h16.5" />
      <path d="M7.5 13.5l3.5-4.5 3.5 2.5 4.5-5" />
      <path d="M7.5 18l3.5-2.5 3.5 1 4.5-3" opacity="0.55" />
    </svg>
  );
}

export function IconTaxes({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M14.8 8.6c-.5-.7-1.5-1.1-2.6-1.1-1.5 0-2.6.9-2.6 2.2 0 3 .6 3.4.6 4.6 0 .8-.5 1.4-1.4 1.8h6.2" />
      <path d="M9.2 12h4.4" />
    </svg>
  );
}

export function IconRates({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M5 19 19 5" />
      <circle cx="7.5" cy="7.5" r="2.4" />
      <circle cx="16.5" cy="16.5" r="2.4" />
    </svg>
  );
}

export function IconAsk({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} {...iconProps}>
      <path d="M4.5 5.5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3.5V16.5h-2A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5Z" />
      <path d="M9.8 9.6c0-1.1.9-1.8 2.2-1.8s2.2.7 2.2 1.7c0 1.5-2.2 1.4-2.2 3" />
      <path d="M12 14.4v.1" />
    </svg>
  );
}

// Two bars meeting at a tipping point: a seat that could go either way.
export function IconSwing({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20 12 5l8 15" />
      <path d="M7.5 14h9" />
      <path d="M12 5V3" />
      <path d="M3 20h18" />
    </svg>
  );
}

// Two hexagon seats side by side with a bar between: put two constituencies against each other.
export function IconSeatCompare({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 4 9.5 5.7v3.6L6.5 11 3.5 9.3V5.7L6.5 4Z" />
      <path d="M17.5 13 20.5 14.7v3.6L17.5 20l-3-1.7v-3.6L17.5 13Z" />
      <path d="M12 7h8M4 17h8" />
    </svg>
  );
}

export function IconBallot({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 13h15v6.5a1 1 0 0 1-1 1h-13a1 1 0 0 1-1-1V13Z" />
      <path d="M8.5 16.5h7" />
      <path d="M8 3.5h8v8.2H8z" />
      <path d="m9.9 7.4 1.4 1.4 2.7-2.9" />
    </svg>
  );
}

export function IconWhoStands({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4.5" y="3.5" width="15" height="17" rx="2.5" />
      <circle cx="12" cy="9.2" r="2.4" />
      <path d="M7.9 16.6c.6-2 2.1-3.1 4.1-3.1s3.5 1.1 4.1 3.1" />
    </svg>
  );
}

export function IconCompareAreas({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 20.5V9.5L8 6.5l4.5 3v11" />
      <path d="M12.5 20.5v-7.5l4-2.5 4 2.5v7.5" />
      <path d="M2.5 20.5h19M6.2 13.5h3.6M6.2 16.8h3.6M15 16.2h3" />
    </svg>
  );
}

export function IconPollingDay({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 11.5h16v7.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-7.5Z" />
      <path d="M8 11.5V4.5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v7" />
      <path d="m10 7.6 1.4 1.4 2.8-2.9M9 15.5h6" />
    </svg>
  );
}

export function IconCalendar({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
      <path d="m9.6 15 1.7 1.7 3.2-3.4" />
    </svg>
  );
}

export function IconScales({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v15M7.5 19.5h9M12 6.5 4.5 8M12 6.5 19.5 8" />
      <path d="M4.5 8 2.4 13.4a3 3 0 0 0 4.2 0L4.5 8ZM19.5 8l-2.1 5.4a3 3 0 0 0 4.2 0L19.5 8Z" />
    </svg>
  );
}

export function IconEuStars({ size = 17 }) {
  const dots = Array.from({ length: 10 }, (_, i) => [12 + 7.6 * Math.cos((i / 10) * Math.PI * 2 - Math.PI / 2), 12 + 7.6 * Math.sin((i / 10) * Math.PI * 2 - Math.PI / 2)]);
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true">
      {dots.map(([x, y], i) => <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="1.5" />)}
    </svg>
  );
}

export function IconMortarboard({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m2.5 9.5 9.5-4.5 9.5 4.5-9.5 4.5-9.5-4.5Z" />
      <path d="M6.5 11.8V16c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.2M21.5 9.5V15" />
    </svg>
  );
}

// A board with a pointer in front of a class: Teacher mode.
export function IconClassroom({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3.5" width="18" height="11" rx="1.8" />
      <path d="M7 8.2h6M7 11h3.5M16.5 8.2l1.5 1.5" />
      <path d="M12 14.5v3M8 20.5l4-3 4 3" />
    </svg>
  );
}

export function IconDefence({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4.5 6v5.5c0 4.6 3.1 7.9 7.5 9.5 4.4-1.6 7.5-4.9 7.5-9.5V6L12 3Z" />
      <path d="m12 8.2 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4L12 8.2Z" />
    </svg>
  );
}

export function IconPension({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3.5a8.5 8.5 0 0 0-8.5 8.5h17A8.5 8.5 0 0 0 12 3.5Z" />
      <path d="M12 12v6.2a2 2 0 0 0 4 0" />
    </svg>
  );
}

// An elderly man with glasses, a moustache and a beard, for Ageing and pensions. A filled silhouette, so it takes the colour of the text around it.
export function IconElder({ size = 17 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true">
      <path d="M12 1.8C15.4 1.8 17.7 4.2 17.7 7.5c0 .4 0 .7-.1 1 1-.3 1.8.4 1.7 1.4-.1.9-.9 1.5-1.8 1.3.1 3.1-1.5 5.4-5.5 6.700-4-1.300-5.600-3.600-5.500-6.700-.9.200-1.700-.4-1.800-1.300-.1-1 .7-1.700 1.700-1.400-.1-.3-.1-.6-.1-1C6.300 4.200 8.600 1.800 12 1.800ZM9.500 5.900a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 1 0 0-3.800ZM9.500 6.700a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 1 1 0-2.200ZM14.500 5.900a1.900 1.900 0 1 0 0 3.800 1.900 1.900 0 1 0 0-3.800ZM14.500 6.700a1.100 1.100 0 1 1 0 2.200 1.100 1.100 0 1 1 0-2.200ZM11.300 7.500h1.400v.7h-1.400ZM11.700 12.100c-1 .8-2.600.8-3.700-.3l.5-.5c.9.8 2 .8 3.200.2ZM12.300 12.100c1 .8 2.600.8 3.700-.3l-.5-.5c-.9.8-2 .8-3.200.2ZM9.200 14.200c.5 1.100 1.400 1.900 2.400 2.400l.2-.6c-.9-.5-1.600-1.100-2-2ZM14.800 14.200c-.5 1.100-1.400 1.900-2.400 2.400l-.2-.6c.9-.5 1.600-1.100 2-2ZM2.600 22.200c0-2.700 2.300-4.200 5.300-4.900l4.100 2.400 4.100-2.400c3 .7 5.300 2.200 5.300 4.900Z" />
    </svg>
  );
}

export function IconBolt({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
    </svg>
  );
}

// A newspaper: the "what changed this week" feed.
export function IconFeed({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4.5h11.5a1.5 1.5 0 0 1 1.5 1.5v13H6.5A1.5 1.5 0 0 1 5 17.5z" />
      <path d="M18 8.5h1.5A1.5 1.5 0 0 1 21 10v7.5a2 2 0 0 1-3 1.7" />
      <path d="M8.5 8.5h6M8.5 12h6M8.5 15.5h3.5" />
    </svg>
  );
}

// A map pin with a house in it: everything about where you live.
export function IconPinHome({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 21.5s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0c0 5.4 6.5 11 6.5 11z" />
      <path d="M8.9 11 12 8.2l3.1 2.8" />
      <path d="M9.9 10.6v3h4.2v-3" />
    </svg>
  );
}

// A person wearing a rosette: a local councillor.
export function IconCouncillor({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="10" cy="7.5" r="3.3" />
      <path d="M3.5 20c.3-3.9 3-6.2 6.5-6.2 1.2 0 2.3.3 3.2.8" />
      <circle cx="17.5" cy="16.5" r="3" />
      <path d="m16.2 19 -.8 2.5 2.1-1 2.1 1-.8-2.5" />
    </svg>
  );
}

// Two benches facing each other, a tick centred over one and a cross centred over the other: how the Lords divide.
export function IconLordsVote({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 19h7.5M13.5 19H21" />
      <path d="M4.5 19v-4h4.5v4M15 19v-4h4.5v4" />
      <path d="m4.4 8.2 2.3 2.4 3.9-4.6" />
      <path d="m15.2 6.4 4.2 4.2M19.4 6.4l-4.2 4.2" />
    </svg>
  );
}

export function IconAccess({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="7.6" r="1.1" fill="currentColor" />
      <path d="M7 10.5c3.2.9 6.8.9 10 0M12 11v3.2M12 14.2l-2.4 3.8M12 14.2l2.4 3.8" />
    </svg>
  );
}

// A minister joined to two relatives: the ministers' list, which includes family.
export function IconFamilyLinks({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="5.6" r="3" />
      <path d="M12 8.6v3.2M5.8 15.4v-1.6a2 2 0 0 1 2-2h8.4a2 2 0 0 1 2 2v1.6" />
      <circle cx="5.8" cy="18" r="2.5" />
      <circle cx="18.2" cy="18" r="2.5" />
    </svg>
  );
}

// A wrapped present: gifts, jobs and donations.
export function IconGiftBox({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="8.5" width="17" height="4" rx="1" />
      <path d="M5.2 12.5V19a1.5 1.5 0 0 0 1.5 1.5h10.6a1.5 1.5 0 0 0 1.5-1.5v-6.5M12 8.5v12" />
      <path d="M12 8.5C10.2 8.5 7.6 7.7 7.6 5.8a2 2 0 0 1 2-2.1c1.7 0 2.4 2.6 2.4 4.8ZM12 8.5c1.8 0 4.4-.8 4.4-2.7a2 2 0 0 0-2-2.1c-1.7 0-2.4 2.6-2.4 4.8Z" />
    </svg>
  );
}

// Price candles on an axis: shares and investments.
export function IconShares({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3.5 3.5v17h17" />
      <rect x="6.8" y="12" width="2.8" height="4.6" rx="0.6" />
      <rect x="11.7" y="8.4" width="2.8" height="5.4" rx="0.6" />
      <rect x="16.6" y="6" width="2.8" height="4.8" rx="0.6" />
      <path d="M8.2 9.8V12M8.2 16.6v1.6M13.1 6.2v2.2M13.1 13.8V16M18 3.8V6M18 10.8V13" />
    </svg>
  );
}

// A loudhailer: what is being said in the news.
export function IconNews({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 10v4a1.5 1.5 0 0 0 1.5 1.5H8l8 4V4.5l-8 4H5.5A1.5 1.5 0 0 0 4 10z" />
      <path d="M19 9.5a3.5 3.5 0 0 1 0 5M8 15.5l1.2 4.7" />
    </svg>
  );
}

// Two front benches facing each other: a head and shoulders on either side of a despatch box.
export function IconFrontBench({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="5.5" cy="7" r="2.5" />
      <circle cx="18.5" cy="7" r="2.5" />
      <path d="M2 19v-2.5a3.5 3.5 0 0 1 7 0V19M15 19v-2.5a3.5 3.5 0 0 1 7 0V19M10.5 14h3v5h-3Z" />
    </svg>
  );
}

// A rosette, as candidates wear.
export function IconStand({ size = 17 }) {
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="9" r="6" />
      <circle cx="12" cy="9" r="2" />
      <path d="m9 14.2-2.5 6.3 3-1 1.5 2 1.6-6.2M15 14.2l2.5 6.3-3-1-1.5 2-1.6-6.2" />
    </svg>
  );
}
