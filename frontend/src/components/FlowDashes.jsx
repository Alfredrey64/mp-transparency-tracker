/** @jsxImportSource react */
import { lane } from "../lib/flowLayout";

// Little dashes that travel along a ribbon: a few lanes of them, more in a thicker ribbon. Styled in moneyflow.css.
export default function FlowDashes({ x0, y0, x1, y1, h, seed }) {
  const n = Math.max(1, Math.floor(h / 13));
  return Array.from({ length: n }, (_, i) => {
    const at = ((i + 0.5) / n) * h;
    return <path key={i} className="mfl-dash" d={lane(x0, y0 + at, x1, y1 + at)} strokeWidth={Math.min(2.4, Math.max(1, h * 0.6))} style={{ animationDelay: `${-(((seed * 7 + i * 13) % 29) / 29) * 3.2}s` }} />;
  });
}
