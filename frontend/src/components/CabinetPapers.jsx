/** @jsxImportSource react */
// The stack of papers on the table in front of each seat (components/CabinetTable.jsx), with a drawing of what their department looks after on the top sheet, or the
// flag for the three national offices. The drawing on the chosen seat's sheet draws itself once. Decoration only: the seat names the person and the department. Prefix ct-.
import NationFlag from "./story/NationFlag";

// One drawing per department on a 32 by 32 grid: the parts filled with a tint of its colour, then the lines, each one stroke so that it can draw itself. A turned
// line is written as [line, degrees].
const ring = (x, y, r) => `M${x} ${y - r}a${r} ${r} 0 1 1-.01 0z`;
const orbit = "M3 16c0-3.3 5.8-6 13-6s13 2.7 13 6-5.8 6-13 6-13-2.7-13-6z";
const DRAWINGS = {
  // the door of Number 10
  pm: { fill: "M8 28V5h16v23z", lines: ["M8 28V5h16v23", "M5 28h22", "M11.5 11.5a4.5 4 0 0 1 9 0z", "M13 16v6", "M18.5 16.2a1.9 2.8 0 1 1-.01 0z", "M21 24.5h.1"] },
  "cabinet-office": { fill: "M12 4h8v7h-8zM3.5 21h7v7h-7zM21.5 21h7v7h-7z", lines: ["M12 4h8v7h-8z", "M16 11v5", "M7 21v-5h18v5", "M3.5 21h7v7h-7z", "M21.5 21h7v7h-7z"] },
  // the red box, with the pound on it
  treasury: { fill: "M5 11h22v16H5z", lines: ["M5 11h22v16H5z", "M12 11V7h8v4", "M19 16.5c-.6-2.3-4.8-2.2-4.8.9V23", "M12 23h8", "M12 19.7h5.5"] },
  foreign: { fill: ring(16, 16, 12), lines: [ring(16, 16, 12), "M4 16h24", "M16 4c-7 6-7 18 0 24", "M16 4c7 6 7 18 0 24"] },
  defence: { fill: "M16 3.5l11 4V15c0 7-4.5 11-11 13.5C9.500 26 5 22 5 15V7.500z", lines: ["M16 3.5l11 4V15c0 7-4.500 11-11 13.500C9.500 26 5 22 5 15V7.500z", "M16 9.500l1.800 3.800 4.100.6-3 2.900.7 4.100-3.600-1.900-3.600 1.900.7-4.100-3-2.900 4.100-.6z"] },
  // a passport
  home: { fill: "M8 4h16v24H8z", lines: ["M8 4h16v24H8z", ring(16, 13.5, 5), "M11 13.5h10", "M16 8.500c-3 2.500-3 7.500 0 10", "M16 8.500c3 2.500 3 7.500 0 10", "M12 23.500h8"] },
  justice: { fill: "M3 18a4 4 0 0 0 8 0zM21 18a4 4 0 0 0 8 0z", lines: ["M16 5v22", "M10 27h12", "M6 9h20", "M7 9l-4 9h8z", "M25 9l-4 9h8z", "M3 18a4 4 0 0 0 8 0", "M21 18a4 4 0 0 0 8 0"] },
  health: { fill: "M16 28C8 22.500 3.500 18 3.500 12.500a6.200 6.200 0 0 1 12.500-1.700a6.200 6.200 0 0 1 12.500 1.700c0 5.500-4.500 10-12.500 15.500z", lines: ["M16 28C8 22.500 3.500 18 3.500 12.500a6.200 6.200 0 0 1 12.500-1.700a6.200 6.200 0 0 1 12.500 1.700c0 5.500-4.500 10-12.500 15.500z", "M7 16h5l2.500-4.500 3.500 9 2.500-4.500H25"] },
  education: { fill: "M2.500 12L16 6l13.500 6L16 18z", lines: ["M2.500 12L16 6l13.500 6L16 18z", "M8 15v7c4 3.500 12 3.500 16 0v-7", "M29.500 12v10", "M29.500 22v2.500"] },
  // a cargo ship
  business: { fill: "M3.500 20h25l-3.500 7H7zM8 13h7v7H8zM17 9h7v11h-7z", lines: ["M3.500 20h25l-3.500 7H7z", "M8 20v-7h7v7", "M17 20V9h7v11", "M17 14.500h7", "M3 30c3-1.800 5.500 1.800 8.500 0s5.500 1.800 9 0 5.500 1.800 8.500 0"] },
  // a wind turbine
  energy: { fill: "M15 10L16 2.500l1.500 7.500zM14 13.500L7.500 18.500l5-7zM18 13.500l7 3-7.500.5z", lines: [ring(16, 12, 2), "M15 10L16 2.500l1.200 7.600", "M14.200 13L7.500 18.500l5.700-7", "M17.900 12.800L25 16.800l-7.800.2", "M16 14v14", "M11 28.500h10"] },
  housing: { fill: "M7 14v14h18V14l-9-8z", lines: ["M3.500 16L16 5l12.500 11", "M7 14v14h18V14", "M13 28v-8h6v8", "M22 10V6h3v7"] },
  // the front of a train
  transport: { fill: "M7 8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7H7z", lines: ["M11 4h10a4 4 0 0 1 4 4v13a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3V8a4 4 0 0 1 4-4z", "M7 15h18", "M11.500 19.500h.1", "M20.500 19.500h.1", "M11 24l-3.500 5.500", "M21 24l3.500 5.500", "M9.500 27h13"] },
  environment: { fill: "M27 5C14 5 6 11 6 20c0 2.500.5 4.500 1.500 6C19 27 28 19 27 5z", lines: ["M27 5C14 5 6 11 6 20c0 2.500.5 4.500 1.500 6C19 27 28 19 27 5z", "M4.500 29c4-10 10-14 17-17", "M11.500 19.500h6.500", "M16 15.500V10"] },
  culture: { fill: ring(8.500, 23.500, 3.500) + ring(22.500, 20.500, 3.500), lines: [ring(8.500, 23.500, 3.500), ring(22.500, 20.500, 3.500), "M12 23.500V8l14-3.500v16", "M12 13l14-3.500"] },
  work: { fill: "M4 10h24v17H4z", lines: ["M4 10h24v17H4z", "M11.500 10V5.500h9V10", "M4 17c7 4.500 17 4.500 24 0", "M14 18h4v4h-4z"] },
  science: { fill: ring(16, 16, 2.500), lines: [ring(16, 16, 2.500), orbit, [orbit, 60], [orbit, 120]] },
  // a gavel on its block
  law: { fill: "M12.500 8l5-5 9.500 9.500-5 5z", lines: ["M12.500 8l5-5 9.500 9.500-5 5z", "M16 14L5 25a2.100 2.100 0 0 0 3 3l11-11", "M17 29h12", "M19 29v-3h8v3"] },
  // the clock tower
  leader: { fill: "M12 28V11h8v17zM11 11l5-8 5 8z", lines: ["M12 28V11h8v17", "M11 11l5-8 5 8z", "M8 28.500h16", ring(16, 16, 2.800), "M16 14.500V16h1.500", "M14 23v5.500", "M18 23v5.500"] },
  equalities: { fill: ring(16, 16, 12), lines: [ring(16, 16, 12), "M10 13h12", "M10 19h12"] },
  whips: { fill: "M5 4h22v24H5z", lines: ["M5 4h22v24H5z", "M8 10l1.800 1.800L13 8.500", "M8 17l1.800 1.800L13 15.500", "M8 24l1.800 1.800L13 22.500", "M16 10h8", "M16 17h8", "M16 24h8"] },
};
const PLAIN = { fill: "M7 4h18v24H7z", lines: ["M7 4h18v24H7z", "M11 11h10", "M11 16h10", "M11 21h6"] };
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

export default function CabinetPapers({ seats, side, picked, over }) {
  return (
    <div className="ct-papers" data-side={side}>
      {seats.map(({ dept }, i) => (
        <span key={dept.key} className="ct-doc-slot">
          <span className="ct-doc" data-on={dept.key === picked ? "1" : undefined} data-over={dept.key === over ? "1" : undefined} style={{ "--ca": dept.colour, "--i": i }}>
            {FLAGS[dept.key] ? <NationFlag kind={FLAGS[dept.key]} className="ct-flag" /> : <Drawing of={DRAWINGS[dept.key] ?? PLAIN} />}
          </span>
        </span>
      ))}
    </div>
  );
}
