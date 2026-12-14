/** @jsxImportSource react */
import { Children, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FoldLimit } from "../lib/foldLimit";
import "../fold.css";
import { toCss } from "../lib/zoom";

// A long list on a profile, folded until asked for, so what follows it is not a long scroll away. Beside the summary cards on a wide screen it ends level with the card it is lined up
// with (FoldLimit); otherwise it shows the first `count`, which are the latest because every list given here is newest first. Entries that are folded away cannot be reached by keyboard or
// screen reader until it is opened, and a printed page has all of them.
const WIDE = "(min-width: 760px)"; // where the profile becomes two columns (.pg-grid in index.css)
const BUTTON = 58; // the button and the space above it (fold.css)
const LEAST = 420;
const SPARE = 60; // a list only a little longer than the room for it is left whole

function useWide() {
  const [wide, setWide] = useState(() => Boolean(window.matchMedia?.(WIDE).matches));
  useEffect(() => {
    const query = window.matchMedia?.(WIDE);
    if (!query) return undefined;
    const on = () => setWide(query.matches);
    query.addEventListener("change", on);
    return () => query.removeEventListener("change", on);
  }, []);
  return wide;
}

export default function FoldList({ children, count = 5, noun = "entries", as: List = "div", style }) {
  const limit = useContext(FoldLimit);
  const beside = useWide() && limit != null;
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(null); // { height, fade } when there is more than is shown
  const box = useRef(null);
  const list = useRef(null);
  const button = useRef(null);
  const held = useRef(null); // where the button was on screen, kept there when the list folds up
  const total = Children.count(children);

  const measure = useCallback(() => {
    const el = list.current;
    if (!el || !el.offsetHeight) return; // not on screen (inside a closed section): measured again when it is
    let next = null;
    if (beside) {
      const column = box.current.closest(".pg-left-inner");
      const above = toCss(box.current.getBoundingClientRect().top - (column ?? box.current).getBoundingClientRect().top);
      const room = Math.round(Math.max(LEAST, limit - above - BUTTON));
      if (el.scrollHeight > room + SPARE) next = { height: room, fade: true };
    } else if (el.children.length > count) {
      const last = el.children[count - 1];
      next = { height: last.offsetTop + last.offsetHeight, fade: false };
    }
    setCut((old) => (old?.height === next?.height && old?.fade === next?.fade ? old : next));
  }, [beside, limit, count]);

  useLayoutEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined") return undefined;
    const watcher = new ResizeObserver(measure);
    watcher.observe(list.current);
    return () => watcher.disconnect();
  }, [measure, total]);

  useLayoutEffect(() => {
    for (const item of list.current.children) item.toggleAttribute("inert", Boolean(cut && !open && item.offsetTop + item.offsetHeight > cut.height + 1));
  });

  useLayoutEffect(() => {
    if (held.current == null) return;
    window.scrollBy({ top: button.current.getBoundingClientRect().top - held.current, behavior: "instant" });
    held.current = null;
  }, [open]);

  function toggle() {
    if (open) held.current = button.current.getBoundingClientRect().top;
    setOpen(!open);
  }

  const folded = Boolean(cut) && !open;
  return (
    <div ref={box}>
      <div className="fold" data-fade={folded && cut.fade ? "1" : "0"} data-open={open ? "1" : "0"} style={folded ? { maxHeight: cut.height } : undefined}>
        <List ref={list} className="fold-list" style={style}>{children}</List>
      </div>
      {cut && (
        <div className="fold-bar">
          <button ref={button} type="button" aria-expanded={open} onClick={toggle}>
            {open ? "Show fewer" : `Show all ${total} ${noun}`}
            <svg viewBox="0 0 12 8" width="12" height="8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
