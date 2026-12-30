import { GLYPHS } from "../lib/glyphs";

const GAP = 1.4;
// Letters with a heavy upright on the left look left of centre even when their edges are exactly centred, so each is moved right by about the amount its weight sits left of the middle
// (measured from the shapes, in the same units as the 10-unit capital height).
const NUDGE = { A: 0.3, B: 0.5, C: 0.45, D: 0.45, E: 0.6, "£": 0.5 };

// A letter or number for a circle badge, drawn from the site's own font as a shape centred on its ink, so it sits dead centre in every browser.
// The badge around it centres the shape (display: grid; place-items: center); the badge's font size sets the height of the capitals.
export default function Glyph({ text }) {
  const chars = String(text).split("");
  if (!chars.every((c) => GLYPHS[c])) return text;
  const total = chars.reduce((n, c) => n + GLYPHS[c][0], 0) + GAP * (chars.length - 1);
  const half = total / 2 + 0.6;
  const nudge = chars.reduce((n, c) => n + (NUDGE[c] ?? 0), 0) / chars.length;
  const at = chars.map((c, i) => -total / 2 + chars.slice(0, i).reduce((n, b) => n + GLYPHS[b][0] + GAP, 0) + GLYPHS[c][0] / 2);
  return (
    <>
      <svg className="glyph" viewBox={`${-half} -6 ${half * 2} 12`} style={{ width: `${half * 2 * 0.07}em`, height: "0.84em" }} aria-hidden="true" focusable="false">
        {chars.map((c, i) => <path key={i} d={GLYPHS[c][1]} transform={`translate(${at[i] + nudge} 0)`} />)}
      </svg>
      <span className="sr-only">{text}</span>
    </>
  );
}
