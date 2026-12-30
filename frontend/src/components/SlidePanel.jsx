/** @jsxImportSource react */
// The panel a card opens under its row. It is in the page at its full height from the start; lib/slideHeight.js uncovers it and glides what is below, both ways.
//   from    the height of the panel it takes over from, when another in the same place closes as this one opens (0 otherwise)
//   onGone  called once a closing panel is out of sight, to take it out of the page
import { useLayoutEffect, useRef } from "react";
import { slideHeight } from "../lib/slideHeight";
import "../slidePanel.css";

export default function SlidePanel({ open, from = 0, onGone, className = "", radius = 0, children, ...rest }) {
  const ref = useRef(null);
  const start = useRef(from);
  const gone = useRef(onGone);
  useLayoutEffect(() => { gone.current = onGone; });

  useLayoutEffect(() => {
    const el = ref.current;
    el.style.display = "";
    const full = el.offsetHeight;
    const slide = open ? slideHeight(el, start.current, full, { radius }) : slideHeight(el, full, 0, { radius });
    let live = true;
    slide.finished.then(() => {
      if (!live) return;
      if (!open) el.style.display = "none"; // out of the layout in the same task as the glide is let go, so nothing flickers
      slide.release();
      if (!open) gone.current?.();
    });
    return () => { live = false; slide.release(); };
  }, [open, radius]);

  return (
    <div {...rest} ref={ref} className={`slide-panel ${className}`.trim()} data-open={open ? "true" : "false"} inert={!open} role="region">
      {children}
    </div>
  );
}
