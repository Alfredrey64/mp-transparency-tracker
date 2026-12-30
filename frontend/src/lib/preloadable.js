import { createElement, lazy, useState } from "react";

// A part fetched on demand that, once its file has arrived, draws at once. React.lazy alone still shows the waiting state for a moment the first time, even when the file is
// already here, which on a tab press is a flash of "Loading" and then a jump. Returns the part and the function that fetches it ahead.
export function preloadable(load) {
  let ready = null;
  let pending = null;
  const preload = () => {
    pending ??= load().then((m) => { ready = m.default; return m; }, (error) => { pending = null; throw error; });
    return pending;
  };
  const Later = lazy(preload);
  function Part(props) {
    // Chosen once for each time it is put on the page, so it is never swapped for the other while it is showing.
    const [Shown] = useState(() => ready ?? Later);
    return createElement(Shown, props);
  }
  preload.done = () => ready !== null;
  return [Part, preload];
}
