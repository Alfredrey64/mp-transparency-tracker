// The width a drawing has to work with, and whether it is on screen.
import { useEffect, useRef, useState } from "react";

export function useStage() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => setWidth(el.clientWidth));
    ro?.observe(el);
    let io = null;
    if (typeof IntersectionObserver === "undefined") setSeen(true);
    else { io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(el); }
    return () => { ro?.disconnect(); io?.disconnect(); };
  }, []);
  return [ref, width, seen];
}
