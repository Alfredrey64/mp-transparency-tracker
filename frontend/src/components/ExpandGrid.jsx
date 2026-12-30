/** @jsxImportSource react */
import { useState, useEffect } from "react";
import SlidePanel from "./SlidePanel";
import { useOpenPanel } from "../lib/useOpenPanel";
import "../expandGrid.css";

// A grid of cards where pressing one opens its details as a panel under the whole row it is in, instead of growing the card itself. No card moves sideways or changes size, so
// a row never ends up with one tall box beside short ones. Opening and closing are smooth (components/SlidePanel.jsx).
//   items     the things to show, in order
//   itemKey   (item) => a stable key
//   card      (item, { open, toggle, index, panelId }) => the closed card; the button inside it should carry aria-expanded={open}, aria-controls={panelId} and onClick={toggle}
//   panel     (item) => the contents of the open panel
//   label     (item) => the name read out for the panel
//   initialKey  the key of an item to start open, for a link that points at one
//   min       the narrowest a card may be, in px, which with the width decides how many fit in a row
// A key can be a title ("Other / Uncategorised"); an id may not hold spaces or slashes, or aria-controls points at nothing.
const idFor = (key) => `eg-${String(key).replace(/[^A-Za-z0-9_-]+/g, "-")}`;

export default function ExpandGrid({ items, itemKey, card, panel, label, min = 320, gap = 14, initialKey = null, className = "" }) {
  const [gridRef, setGrid] = useState(null);
  const [columns, setColumns] = useState(1);
  useEffect(() => {
    const grid = gridRef;
    if (!grid || typeof ResizeObserver === "undefined") return undefined;
    // The count of columns auto-fill makes: as many minimum-width cards as fit across, counting the gaps. Worked out from the width, not read back from the grid, because the
    // grid's own columns change when a short last row is centred (below).
    const measure = () => { const w = grid.clientWidth; setColumns(Math.max(1, Math.floor((w + gap) / (Math.min(w, min) + gap)))); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(grid);
    return () => ro.disconnect();
  }, [gridRef, items.length, min, gap]);

  const rowOf = (key) => Math.floor(items.findIndex((item) => itemKey(item) === key) / columns);
  const { openKey, closingKey, from, toggle, dropClosing } = useOpenPanel({ idFor, sameRow: (a, b) => rowOf(a) === rowOf(b), initialKey, reveal: true });

  const rowEnd = (at) => Math.min(items.length - 1, (Math.floor(at / columns) + 1) * columns - 1);
  // A last row with fewer cards than the rows above sits centred under them, not against the left edge. The grid then has two tracks for every card column, each card spans two,
  // and an empty spacer before the first card of the last row takes up half the missing cards' width.
  const short = columns > 1 ? items.length % columns : 0;
  const pad = short ? columns - short : 0;
  return (
    <div ref={setGrid} data-no-balance="" data-padded={pad ? "" : undefined} className={`eg-grid ${className}`} style={{ "--eg-gap": `${gap}px`, gridTemplateColumns: pad ? `repeat(${columns * 2}, minmax(0, 1fr))` : `repeat(auto-fill, minmax(min(100%, ${min}px), 1fr))` }}>
      {items.flatMap((item, i) => {
        const key = itemKey(item);
        const out = [];
        if (pad && i === items.length - short) out.push(<span key="eg-pad" className="eg-pad" aria-hidden="true" style={{ gridColumn: `span ${pad}` }} />);
        out.push(card(item, { open: openKey === key, toggle: () => toggle(key), index: i, panelId: idFor(key) }));
        // An item's panel sits under the last card of the row it is in.
        items.forEach((other, at) => {
          const otherKey = itemKey(other);
          if (rowEnd(at) === i && at <= i && (openKey === otherKey || closingKey === otherKey)) {
            out.push(
              <SlidePanel key={`panel-${otherKey}`} id={idFor(otherKey)} aria-label={label(other)} className="eg-detail" open={openKey === otherKey} from={openKey === otherKey ? from : 0} onGone={dropClosing}>
                {panel(other)}
              </SlidePanel>,
            );
          }
        });
        return out;
      })}
    </div>
  );
}
