import { useEffect, useLayoutEffect, useRef } from "react";

// For a box whose contents are swapped (one stage of a walk-through for the next): its height glides to the new one instead of jumping, so whatever sits
// underneath moves smoothly. Give the returned ref to a wrapper that stays put, and pass the value that changes when the contents do.
export function useGlideHeight(shown, calm = false) {
  const ref = useRef(null);
  const last = useRef(0);
  const running = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const watch = new ResizeObserver(() => { last.current = el.offsetHeight; });
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const from = last.current;
    running.current?.cancel();
    const to = el.offsetHeight;
    last.current = to;
    if (calm || !from || from === to || typeof el.animate !== "function") return;
    running.current = el.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [shown, calm]);

  return ref;
}
