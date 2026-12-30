import { Children, useCallback, useLayoutEffect, useRef, useState } from "react";
import { FoldLimit } from "../lib/foldLimit";

// The MP page's two columns: the declared-interests list on the left, the summary cards on the right. When the list is short, the cards do not carry on alone in the right
// column with a blank left side beside them: once the list ends, the remaining cards flow into the space under it, so the page is used across its whole width.
//
// It is a grid of one-pixel rows. Each piece reports its height and takes that many rows, so the browser packs the cards into whichever column has room first, a little like
// a masonry layout. On a phone (one column, see .pg-grid in index.css) none of this applies and everything simply stacks as it did.
const GAP = 16;
// A card taller than this when it is one column wide takes the whole width instead (a long list of speeches or questions), so one long card does not leave a tall empty space beside it.
const TALL = 1400;

// How many of the one-pixel rows a piece of this height takes: one that draws nothing takes no space and no gap.
const rows = (h) => (h < 1 ? 1 : Math.ceil(h) + GAP);

function useHeight(onHeight) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    // A piece that is put away (display: none) has no boxes at all: its last height is kept, ready for when it comes back.
    const read = () => { if (el.getClientRects().length) onHeight(el.offsetHeight); };
    read();
    if (typeof ResizeObserver === "undefined") return undefined;
    // Placed again before the browser draws: left to its own time, React would show one frame with the cards in their old places.
    const watcher = new ResizeObserver(read);
    watcher.observe(el);
    return () => watcher.disconnect();
  }, [onHeight]);
  return ref;
}

function Slot({ index, onSize, children }) {
  const report = useCallback((h) => onSize(index, h), [index, onSize]);
  const ref = useHeight(report);
  return <div ref={ref} className="pg-slot">{children}</div>;
}

// `alignTo` names the card (by its key) whose foot a folded list in the left column lines up with. `view` names what the left column is showing: when it changes, everything is
// measured and placed again before the browser draws. Left to the size watchers alone, there would be one frame with the new view beside the cards' old places.
export default function ProfileGrid({ left, cards, leftFull = false, alignTo, view }) {
  const [leftHeight, setLeftHeight] = useState(0);
  const [heights, setHeights] = useState({});
  const onLeft = useCallback((h) => setLeftHeight((old) => (old === h ? old : h)), []);
  const [wide, setWide] = useState({});
  const onSize = useCallback((i, h) => {
    setHeights((old) => (old[i] === h ? old : { ...old, [i]: h }));
    // Decided once, from the one-column height: spanning halves the height, which must not flip the card back.
    if (h > TALL) setWide((old) => (old[i] ? old : { ...old, [i]: true }));
  }, []);
  const leftRef = useHeight(onLeft);
  const items = Children.toArray(cards);
  // Where the foot of that card falls in the right-hand column (or of the last card above it, if it draws nothing). A card wide enough to take both columns ends the run.
  let limit = 0;
  let top = 0;
  const last = cards.findIndex((c) => c?.key === alignTo);
  for (let i = 0; i <= last && !wide[i]; i++) {
    const h = heights[i] ?? 0;
    if (h >= 1) limit = top + Math.ceil(h);
    top += h < 1 ? 1 : Math.ceil(h) + GAP;
  }

  const grid = useRef(null);
  // Two steps, so that what the new view does to itself first (a long list folding up) is done by the time it is measured. Both happen before anything is drawn.
  const [drawn, setDrawn] = useState(view);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- measuring after the new view is in the page is the point
  useLayoutEffect(() => { setDrawn(view); }, [view]);
  useLayoutEffect(() => {
    const height = (el) => (el?.getClientRects().length ? el.offsetHeight : null);
    const list = height(grid.current.querySelector(":scope > .pg-left > .pg-left-inner"));
    if (list !== null) onLeft(list);
    grid.current.querySelectorAll(":scope > .pg-cell > .pg-slot").forEach((slot, i) => {
      const h = height(slot);
      if (h !== null) onSize(i, h);
    });
  }, [drawn, onLeft, onSize]);

  // A card that moves from one column to the other, or comes back after being put away, fades into its new place instead of blinking there.
  const places = useRef(new WeakMap());
  useLayoutEffect(() => {
    for (const cell of grid.current.querySelectorAll(":scope > .pg-cell")) {
      const now = cell.getClientRects().length ? cell.offsetLeft : -1;
      const was = places.current.get(cell);
      places.current.set(cell, now);
      if (was !== undefined && now >= 0 && was !== now) cell.animate?.([{ opacity: 0.35 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    }
  });

  return (
    <div ref={grid} className="pg-grid" data-full={leftFull ? "1" : "0"}>
      <div className="pg-left" style={{ gridRow: `1 / span ${Math.max(1, Math.ceil(leftHeight) + GAP)}` }}>
        <div ref={leftRef} className="pg-left-inner"><FoldLimit.Provider value={limit}>{left}</FoldLimit.Provider></div>
      </div>
      {/* The cards are only put away while the left column has the whole width, never taken off the page: taken off, each would fetch its figures again on the way back. */}
      {items.map((card, i) => {
        const h = heights[i] ?? 0;
        const span = rows(h);
        return <div key={card.key ?? i} className="pg-cell" data-wide={wide[i] ? "1" : "0"} style={leftFull ? { display: "none" } : { gridRow: `span ${span}` }}><Slot index={i} onSize={onSize}>{card}</Slot></div>;
      })}
    </div>
  );
}
