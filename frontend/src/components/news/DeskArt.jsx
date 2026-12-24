/** @jsxImportSource react */

// A picture for each subject's desk, in two tones: the soft shapes first, then the lines that draw them. Decorative; the desk's name is written beside it.
const ART = {
  health: { fill: "M24 41C12 33 5 26 5 18c0-5.5 4.5-9.5 9.500-9.500 4 0 7.500 2 9.500 5.500 2-3.500 5.500-5.500 9.500-5.500C38.500 8.500 43 12.500 43 18c0 8-7 15-19 23z", line: "M9 24h9l3-7 5 13 4-9 2 3h7" },
  defence: { fill: "M21 6a15 15 0 1 0 0 30 15 15 0 0 0 0-30z", line: "M6 21h30M21 6c-9 8-9 22 0 30M21 6c9 8 9 22 0 30", front: "M35 24l9 3.500v5.500c0 5.500-4 9.500-9 11.500-5-2-9-6-9-11.500v-5.500z" },
  justice: { fill: "M3 28h16a8 6 0 0 1-16 0zM29 28h16a8 6 0 0 1-16 0z", line: "M24 7v33M14 41h20M9 14c6 0 9-3 15-3s9 3 15 3M11 14L3 28M11 14l8 14M37 14l-8 14M37 14l8 14" },
  environment: { fill: "M7 39c0-17 12-25 31-21 0 17-12 26-31 21zM36 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", line: "M6 43c5-11 13-17 23-20M17 31v-8M24 26h8" },
  transport: { fill: "M26 22l9.500-9 9.500 9v19H26zM6 17h14a3 3 0 0 1 3 3v17H3V20a3 3 0 0 1 3-3z", line: "M23 23l12.500-12L46 21M32 41v-9h7v9M3 27h20M8 37v4M18 37v4M2 42h44" },
  nations: { fill: "M10 7h23l-5 8 5 8H10zM30 27h15l-3.500 5 3.500 5H30z", line: "M10 43V5M30 43V25M4 43h38" },
  economy: { fill: "M6 31h9v11H6zM20 26h9v16h-9zM34 20h9v22h-9z", line: "M6 22l12-11 8 6 14-12M32 5h8v8M3 42h43" },
  learning: { fill: "M24 7l21 10-21 10L3 17z", line: "M12 22v11c0 3.500 5.500 7 12 7s12-3.500 12-7V22M45 17v13M45 30l-2 6h4z" },
  other: { fill: "M6 8h29v30a4 4 0 0 0 4 4H10a4 4 0 0 1-4-4zM12 15h17v9H12z", line: "M35 17h8v21a4 4 0 0 1-8 0M12 30h17M12 36h11" },
};

export default function DeskArt({ name, className }) {
  const a = ART[name] ?? ART.other;
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={a.fill} fill="currentColor" fillOpacity="0.24" />
      <path d={a.line} />
      {a.front && <path d={a.front} style={{ fill: "var(--art-paper, none)" }} />}
    </svg>
  );
}
