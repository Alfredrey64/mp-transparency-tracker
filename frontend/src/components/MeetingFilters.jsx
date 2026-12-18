import { COLORS, FONT_DISPLAY, FONT_BODY, numeric } from "../theme";
import FoldList from "./FoldList";

// The side lists of the Ministers' meetings page and its Trips abroad view.
// A filter row: a name, how much it covers (`count` sets the bar, `shown` is what is written when it differs, as with a cost), and a thin bar for scale.
export function FilterRow({ label, count, shown = count, max, color, active, onClick }) {
  // The chosen row is filled with a wash of its own colour and has a thick edge on its left, so it cannot be missed.
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      style={{
        display: "block", width: "100%", textAlign: "left", cursor: "pointer", font: "inherit", border: "none", boxSizing: "border-box",
        padding: active ? "8px 10px 8px 9px" : "8px 10px 8px 12px", margin: "1px 0", borderRadius: "0 10px 10px 0",
        borderLeft: `${active ? 5 : 3}px solid ${active ? color : "transparent"}`,
        background: active ? `color-mix(in srgb, ${color} 14%, transparent)` : "none",
      }}
    >
      <span style={{ display: "flex", justifyContent: "space-between", gap: 10, fontFamily: FONT_BODY, fontSize: 14, color: active ? COLORS.ink : COLORS.inkSoft, fontWeight: active ? 800 : 600 }}>
        <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{label}</span>
        <span style={{ ...numeric, fontSize: 14, flexShrink: 0 }}>{shown}</span>
      </span>
      {max > 0 && (
        <span style={{ display: "block", height: active ? 4 : 3, marginTop: 5, background: COLORS.hairline, borderRadius: 2 }}>
          <span style={{ display: "block", height: "100%", width: `${(count / max) * 100}%`, background: color, borderRadius: 2, opacity: active ? 1 : 0.55 }} />
        </span>
      )}
    </button>
  );
}

// Folded to the eight with most meetings until asked for.
export function FilterList({ title, children }) {
  return (
    <div style={{ marginTop: 26 }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 15, fontWeight: 600, color: COLORS.ink, margin: "0 0 6px" }}>{title}</h2>
      <div className="mm-filterlist"><FoldList count={8} noun={title.toLowerCase()}>{children}</FoldList></div>
    </div>
  );
}
