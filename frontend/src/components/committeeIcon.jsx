/** @jsxImportSource react */
import { DRAWINGS, drawingFor } from "../lib/committeeDrawings";

// The picture for a committee name, from lib/committeeDrawings.js.
export function CommitteeIcon({ name, size = 26 }) {
  const key = drawingFor(name);
  return (
    <svg data-drawing={key} aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={DRAWINGS[key]} />
    </svg>
  );
}
