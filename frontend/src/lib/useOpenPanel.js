// Which card's panel is open in a grid of cards, and which is on its way shut. Pressing another card while one is open takes the first away at once and keeps the pressed
// card where it is on screen; if both sit in the same row, the new panel grows or shrinks from the old one's height instead of from nothing.
import { useCallback, useLayoutEffect, useRef, useState } from "react";

export function useOpenPanel({ idFor, sameRow, initialKey = null, reveal = false }) {
  const [state, setState] = useState({ openKey: initialKey, closingKey: null, from: 0 });
  const held = useRef(null); // { key, top } of the pressed card's button, before an open panel above it goes

  const buttonFor = useCallback((key) => document.querySelector(`[aria-controls="${idFor(key)}"]`), [idFor]);

  const toggle = (key) => {
    const { openKey } = state;
    if (openKey === key) { setState({ openKey: null, closingKey: key, from: 0 }); return; }
    let from = 0;
    if (openKey != null) {
      const top = buttonFor(key)?.getBoundingClientRect().top;
      if (top !== undefined) held.current = { key, top };
      if (sameRow(openKey, key)) from = document.getElementById(idFor(openKey))?.offsetHeight ?? 0;
    }
    setState({ openKey: key, closingKey: null, from });
  };

  useLayoutEffect(() => {
    const was = held.current;
    if (!was) return;
    held.current = null;
    const moved = (buttonFor(was.key)?.getBoundingClientRect().top ?? was.top) - was.top;
    if (Math.abs(moved) >= 1) window.scrollBy({ top: moved, behavior: "instant" });
  }, [state.openKey, buttonFor]);

  // with `reveal`, once an open panel has been uncovered, bring its foot into view if it is off screen, so pressing a card low on the page shows what it opened
  useLayoutEffect(() => {
    if (!reveal || state.openKey == null || state.openKey === initialKey) return undefined;
    const timer = setTimeout(() => {
      const panel = document.getElementById(idFor(state.openKey));
      const box = panel?.getBoundingClientRect();
      if (box && (box.bottom > window.innerHeight || box.top < 80)) panel.scrollIntoView({ block: "nearest", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }, 400);
    return () => clearTimeout(timer);
  }, [state.openKey, idFor, initialKey, reveal]);

  const shut = useCallback(() => setState({ openKey: null, closingKey: null, from: 0 }), []);
  const dropClosing = useCallback(() => setState((s) => ({ ...s, closingKey: null })), []);
  return { ...state, toggle, shut, dropClosing };
}
