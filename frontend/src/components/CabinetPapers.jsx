/** @jsxImportSource react */
// The stack of papers on the table in front of each seat (components/CabinetTable.jsx), turned to face whoever sits there, with a drawing of what their department
// looks after on the top sheet. Decoration only: the seat itself names the person and the department. Prefix ct-.

// One drawing per department, on a 24 by 24 grid, each a single set of strokes so that it can draw itself. A department with none gets lines of writing.
const DRAWINGS = {
  pm: "M6 21V3h12v18M4 21h16M15 12h.4M10 7v3M13 7h1.5v3H13z",
  "cabinet-office": "M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z",
  treasury: "M12 2.5a9.500 9.500 0 1 0 .1 0M15.500 8.500c-1-2.500-5.500-2-5.500 1.500v6.500M8 17h8M8 12.500h6",
  foreign: "M12 3a9 9 0 1 0 .1 0M3 12h18M12 3c4 4 4 14 0 18M12 3c-4 4-4 14 0 18",
  defence: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8 12l3 3 5-6",
  home: "M6 3h12v18H6zM12 7a3.500 3.500 0 1 0 .1 0M8.500 10.500h7M9 18h6",
  justice: "M12 4v16M8 20h8M4 7h16M4 7l-2.500 6h5zM20 7l-2.500 6h5z",
  health: "M2 13h5l2-7 4 13 2.500-6H22",
  education: "M12 6C9 3.500 5 4 3 5v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-2-1-6-1.500-9 1zv13",
  business: "M3 8h15l-4-4M21 16H6l4 4",
  energy: "M13 2L5 14h6l-1 8 9-12h-6z",
  housing: "M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6",
  transport: "M6 3h12v13H6zM6 10h12M9 13h.4M15 13h.4M9 16l-3 5M15 16l3 5",
  environment: "M20 4C9 4 4 10 5 19c10 1 15-6 15-15zM5 20c3-6 7-9 11-11",
  culture: "M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z",
  work: "M3 8h18v12H3zM9 8V4h6v4M3 13h18",
  science: "M12 11a1 1 0 1 0 .1 0M2 12c0-5 20-5 20 0S2 17 2 12M7 4c4-2.500 14 14 10 16S3 6 7 4",
  scotland: "M3 5h18v14H3zM3 5l18 14M21 5L3 19",
  wales: "M4 21V6h3v3h3.500V6h3v3H17V6h3v15zM10 21v-5h4v5",
  ni: "M3 21h18M6 21V5M18 21V5M4 5h16M12 5v7M10 12h4",
  law: "M13 3l8 8M11 5l8 8M14 8l-9 9M3 21h11",
  leader: "M9 21V8l3-6 3 6v13M6 21h12M12 9.500a2 2 0 1 0 .1 0M11 17h2",
  equalities: "M12 3a9 9 0 1 0 .1 0M8 10h8M8 14h8",
  whips: "M3 6l2 2 3-4M3 13l2 2 3-4M3 19l2 2 3-4M12 6h9M12 13h9M12 19h9",
};

export default function CabinetPapers({ seats, side, selected }) {
  return (
    <div className="ct-papers" data-side={side}>
      {seats.map(({ dept }, i) => (
        <span key={dept.key} className="ct-doc-slot">
          <span className="ct-doc" data-on={dept.key === selected ? "1" : undefined} style={{ "--ca": dept.colour, "--i": i }}>
            <svg viewBox="0 0 24 24">
              <path pathLength="100" d={DRAWINGS[dept.key] ?? "M5 7h14M5 12h14M5 17h9"} />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );
}
