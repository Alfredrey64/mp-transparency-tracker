import { useEffect, useState } from "react";
import { isAway } from "../../lib/restOffscreen";

// One step number that advances every `ms` while a picture is on screen (go === "1"), is not calmed (still) and has not been paused. The pictures that use it light the stage and move
// their token from the same number, so the two cannot disagree. `wrap` is true when the last move went from the final step back to the first. `pick(i)` jumps to a step and pauses;
// `toggle()` pauses or resumes. `ms` is a time, or a function giving each step its own (pass one that does not change between renders). `box` is a ref to the picture: while that is scrolled well out of view the steps wait, so nothing is redrawn that nobody can see.
export function useStepper(n, go, still, ms, box) {
  const [at, setAt] = useState({ step: 0, wrap: false });
  const [playing, setPlaying] = useState(true);
  const running = go === "1" && !still && playing;
  useEffect(() => {
    if (!running) return undefined;
    const wait = typeof ms === "function" ? ms(at.step) : ms;
    let t;
    const tick = () => {
      if (box?.current && isAway(box.current.getBoundingClientRect(), window.innerWidth, window.innerHeight)) { t = setTimeout(tick, wait); return; }
      setAt((a) => { const next = (a.step + 1) % n; return { step: next, wrap: next < a.step }; });
    };
    t = setTimeout(tick, wait);
    return () => clearTimeout(t);
  }, [running, n, ms, box, at.step]);
  return { step: at.step, wrap: at.wrap, running, pick: (i) => { setAt({ step: i, wrap: false }); setPlaying(false); }, toggle: () => setPlaying((p) => !p) };
}
