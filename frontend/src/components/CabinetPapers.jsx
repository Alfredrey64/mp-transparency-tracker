/** @jsxImportSource react */
// The place set on the table in front of each seat (components/CabinetTable.jsx): papers on a leather pad, with a drawing of what their department looks after on the
// top sheet, or the flag for the three national offices, and here and there a cup or a pen. The drawing on the chosen seat's sheet draws itself once. Decoration only:
// the seat names the person and the department. Prefix ct-.
import NationFlag from "./story/NationFlag";
import { DRAWINGS, PLAIN } from "../lib/deptDrawings";

const FLAGS = { scotland: "S", wales: "W", ni: "NI" };

function Drawing({ of: { fill, lines } }) {
  return (
    <svg className="ct-art" viewBox="0 0 32 32">
      <path className="ct-tint" d={fill} />
      {lines.map((line, i) => {
        const [d, turn] = Array.isArray(line) ? line : [line, 0];
        return <path key={i} className="ct-line" style={{ "--s": i }} pathLength="1" d={d} transform={turn ? `rotate(${turn} 16 16)` : undefined} />;
      })}
    </svg>
  );
}

// What lies about on a working table, each seen from above. Cups and pens sit beside a few of the seats, never all of them.
const Cup = () => (
  <svg className="ct-cup" viewBox="0 0 22 22">
    <circle cx="10" cy="11" r="9.5" fill="#F3EEE1" /><circle cx="10" cy="11" r="9.5" fill="none" stroke="#C9BFA6" />
    <path d="M16 8.500c5-1.500 5 6.500 0 5" fill="none" stroke="#fff" strokeWidth="2.200" />
    <circle cx="10" cy="11" r="6.6" fill="#fff" stroke="#D6CDB8" />
    <circle cx="10" cy="11" r="4.9" fill="#5A341D" /><path d="M6.800 9.500a3.800 3.800 0 0 1 3.600-2.300" fill="none" stroke="#B58760" strokeWidth="1.200" strokeLinecap="round" />
  </svg>
);
const Pen = () => (
  <svg className="ct-pen" viewBox="0 0 8 40">
    <rect x="1.500" y="4" width="5" height="27" rx="2.500" fill="#14213D" />
    <path d="M2 31h4l-2 7z" fill="#D9B45A" /><path d="M4 34v3.500" stroke="#7A5C1E" strokeWidth="0.700" />
    <rect x="1.500" y="23" width="5" height="2.500" fill="#E3BE62" />
    <path d="M5.800 5v12" stroke="#E3BE62" strokeWidth="1.300" strokeLinecap="round" />
    <path d="M3 6v20" stroke="#fff" strokeWidth="0.800" opacity="0.350" strokeLinecap="round" />
  </svg>
);
// a jug of water and two glasses on a silver tray
export const Jug = () => (
  <svg className="ct-jug" viewBox="0 0 66 40">
    <rect x="1" y="2" width="64" height="36" rx="18" fill="#C9D0DC" /><rect x="4" y="5" width="58" height="30" rx="15" fill="#E6EAF1" />
    <circle cx="20" cy="20" r="12.500" fill="#fff" stroke="#93A6C4" strokeWidth="1.200" /><circle cx="20" cy="20" r="9" fill="#8CC3F5" />
    <path d="M9 14 4.500 11.500 8 19" fill="#fff" stroke="#93A6C4" strokeWidth="1.200" strokeLinejoin="round" />
    <path d="M30.500 14c9 0 9 12 0 12" fill="none" stroke="#93A6C4" strokeWidth="2.600" strokeLinecap="round" />
    <path d="M14.500 17a6 6 0 0 1 5.500-3.500" fill="none" stroke="#fff" strokeWidth="1.600" strokeLinecap="round" />
    {[[45, 13.500], [52, 26]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="6.500" fill="#fff" stroke="#93A6C4" strokeWidth="1.100" /><circle cx={x} cy={y} r="4.200" fill="#A9D4F8" /></g>)}
  </svg>
);
const BESIDE = { top: { 0: "pen", 2: "cup", 4: "pen", 7: "cup", 9: "pen", 10: "cup" }, bottom: { 1: "cup", 3: "pen", 6: "cup", 8: "pen" } };
const Clip = () => <svg className="ct-clip" viewBox="0 0 10 20"><path d="M2.500 6v9a2.500 2.500 0 0 0 5 0V4.500a3.200 3.200 0 0 0-6.400 0V14" fill="none" stroke="#8D99B0" strokeWidth="1.400" strokeLinecap="round" /></svg>;

export default function CabinetPapers({ seats, side, picked, over }) {
  return (
    <div className="ct-papers" data-side={side}>
      {seats.map(({ dept }, i) => (
        <span key={dept.key} className="ct-doc-slot" data-on={dept.key === picked ? "1" : undefined} data-pm={dept.key === "pm" ? "1" : undefined} style={{ "--ca": dept.colour }}>
          <span className="ct-doc" data-on={dept.key === picked ? "1" : undefined} data-over={dept.key === over ? "1" : undefined} style={{ "--i": i }}>
            <Clip />
            {FLAGS[dept.key] ? <NationFlag kind={FLAGS[dept.key]} className="ct-flag" /> : <Drawing of={DRAWINGS[dept.key] ?? PLAIN} />}
            <span className="ct-writing" />
          </span>
          {BESIDE[side][i] === "cup" && <Cup />}
          {BESIDE[side][i] === "pen" && <Pen />}
        </span>
      ))}
    </div>
  );
}
