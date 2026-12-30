import { useCallback, useEffect, useState } from "react";
import { useInView } from "./useInView";
import { useCalm } from "./useCalm";

// A picture told in a few steps. It moves on by itself every `every` seconds while it is on screen, until the reader picks a step for themselves. `once` stops it at the
// last step. Anyone who has asked for calmer motion starts on `calmStart` and it stays put.
export function useActs(count, { every = 4, once = false, calmStart = count - 1 } = {}) {
  const calm = useCalm();
  const [watch, seen] = useInView(0.35);
  const [at, setAt] = useState(calm ? calmStart : 0);
  const [mine, setMine] = useState(false);
  const running = seen && !calm && !mine && !(once && at === count - 1);
  useEffect(() => {
    if (!running) return undefined;
    const id = window.setTimeout(() => setAt((n) => (n + 1) % count), every * 1000);
    return () => window.clearTimeout(id);
  }, [running, at, count, every]);
  const pick = useCallback((n) => { setMine(true); setAt(n); }, []);
  const replay = useCallback(() => { setMine(false); setAt(0); }, []);
  return { ref: watch, seen: seen || calm, at, pick, replay, running, calm };
}
