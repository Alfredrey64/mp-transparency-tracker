import { useEffect } from "react";
import { useMotionValue } from "motion/react";

// How far the reader has scrolled through an element, from 0 (its top has reached `from` of the way down the screen) to 1 (its bottom has reached `to`), as a motion value.
// Worked out from what is measured on screen, so it holds on a scaled page (lib/zoom.js), where a calculation from layout positions would run ahead.
export const progressThrough = ({ top, height }, screen, from, to) => Math.min(1, Math.max(0, (screen * from - top) / (screen * (from - to) + height || 1)));

export function useTrackProgress(ref, from, to) {
  const progress = useMotionValue(0);
  useEffect(() => {
    let frame = 0;
    const read = () => { frame = 0; const el = ref.current; if (el) progress.set(progressThrough(el.getBoundingClientRect(), window.innerHeight, from, to)); };
    const later = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => { window.removeEventListener("scroll", later); window.removeEventListener("resize", later); if (frame) cancelAnimationFrame(frame); };
  }, [ref, from, to, progress]);
  return progress;
}
