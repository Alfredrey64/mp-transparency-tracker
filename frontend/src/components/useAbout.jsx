/** @jsxImportSource react */
import { Suspense, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";

// useAbout() -> [open, dialog]: call open({ name, kind, ... }, button) when a name is pressed, and render `dialog` once in the same component. The box itself is a separate file that
// loads on the first press, so it costs nothing on a first visit.
import AboutDialog from "./AboutDialogLazy";

export function useAbout() {
  const [about, setAbout] = useState(null);
  const openerRef = useRef(null);
  const open = useCallback((entry, el) => { if (el) openerRef.current = el; setAbout(entry); }, []);
  const dialog = about ? createPortal(<Suspense fallback={null}><AboutDialog about={about} returnFocusRef={openerRef} onClose={() => setAbout(null)} /></Suspense>, document.body) : null;
  return [open, dialog];
}
