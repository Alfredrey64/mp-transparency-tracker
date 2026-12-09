import { useEffect, useState } from "react";

// A long list inside a box that opens under a press (the 286 donors of a party, say) is drawn a few rows at a time. Drawing all of them in the press's own frame
// holds the phone up for a quarter of a second or more before the box starts to open. So: the first rows at once, and once the box has finished opening (`ready`),
// the rest in small batches on later frames. `reset()` takes it back to the first rows; call it when the box has finished closing, not when it starts to, or the rows
// would vanish under the closing animation.
export function useProgressiveRows(total, { first = 16, step = 40, ready = true } = {}) {
  const [shown, setShown] = useState(first);
  useEffect(() => {
    if (!ready || shown >= total) return undefined;
    const t = setTimeout(() => setShown((n) => Math.min(total, n + step)), 40);
    return () => clearTimeout(t);
  }, [ready, shown, total, step]);
  return [Math.min(shown, total), () => setShown(first)];
}
