/** @jsxImportSource react */
// A tick, cross or dash drawn to sit exactly in the middle of the circle or square that holds it, which a typed character does not: fonts set these a little high.
const SHAPES = { yes: "M2.5 6.5 5 9l4.5-5.500", no: "M3 3l6 6M9 3 3 9", mixed: "M3 4.500h6M6 1.500v6M3 10.500h6", none: "M3 6h6" };

export default function Mark({ kind, size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={SHAPES[kind]} />
    </svg>
  );
}
