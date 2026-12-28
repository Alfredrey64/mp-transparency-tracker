/** @jsxImportSource react */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { COLORS } from "../theme";
import { useT } from "../lib/useLang";

// What a page or a card shows while its figures arrive: a spinner and the word "Loading", over a very faint chamber of 650 seats, one for each MP, that fills with colour and
// empties again. A whole page's placeholder draws the chamber as large as the screen allows (turned on its side on a phone held upright); `compact`, for a box inside a page,
// draws it small. What replaces a page's placeholder eases in.
// The picture is public/chamber.svg and its rules are in index.html, which shows the same thing before the app has started.
// If a page is still not here after a while the placeholder says so, and after longer still offers a way to try again, so nobody is left
// watching it with no explanation. The message sits in room kept for it, so nothing moves when it appears.
const SLOW_MS = 9000;
const STUCK_MS = 20000;
// When the last placeholder left the screen. One that follows straight on takes up where it stopped: no second fade-in, no animation starting over.
let lastLeft = -1e9;

export default function Loading({ compact = false }) {
  const t = useT();
  const [wait, setWait] = useState(0);
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    el?.style.setProperty("--ld-t", `-${Math.round(performance.now())}ms`);
    if (performance.now() - lastLeft < 600) el?.setAttribute("data-again", "1");
    return () => { lastLeft = performance.now(); };
  }, []);
  // If a page's placeholder was on screen long enough to be seen, what takes its place fades in instead of appearing all at once. Only what is new: a banner that
  // was already showing above the placeholder stays exactly as it is, since fading the whole page made it dim and come back.
  useLayoutEffect(() => {
    if (compact) return undefined;
    const born = Date.now();
    const box = ref.current?.parentElement;
    const before = new Set(box?.children ?? []);
    return () => {
      if (Date.now() - born < 400 || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
      // by the next frame the page is in place, and nothing has been painted yet
      requestAnimationFrame(() => {
        if (!box?.isConnected) return;
        // from half-strength, never from nothing: a page that goes fully clear between its placeholder and its figures reads as a blank page
        for (const child of box.children) if (!before.has(child)) child.animate?.([{ opacity: 0.55 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
      });
    };
  }, [compact]);
  useEffect(() => {
    const a = setTimeout(() => setWait(1), SLOW_MS);
    const b = compact ? null : setTimeout(() => setWait(2), STUCK_MS);
    return () => { clearTimeout(a); if (b) clearTimeout(b); };
  }, [compact]);
  return (
    <div ref={ref} role="status" aria-live="polite" className={compact ? "loading-block" : "loading-block loading-page"} style={{ color: COLORS.inkSoft }}>
      <span className="sr-only">{t("Loading…")}</span>
      <span className="ld-stage" aria-hidden="true">
        <span className="ld-house">
          <span className="ld-turn">
            <img className="ld-faint" src="/chamber.svg" alt="" />
            <span className="ld-wipe"><img src="/chamber.svg" alt="" /></span>
          </span>
        </span>
        <span className="ld-tag"><span className="ld-spin" />{t("Loading…")}</span>
      </span>
      {(wait > 0 || !compact) && (
        <p className="loading-slow" data-on={wait > 0 ? "1" : undefined}>
          {wait === 1 ? t("This is taking longer than usual. It will keep trying.") : wait === 2 ? t("Still nothing. Check your connection, then try again.") : null}
          {wait === 2 && <button type="button" onClick={() => window.location.reload()}>{t("Try again")}</button>}
        </p>
      )}
    </div>
  );
}
