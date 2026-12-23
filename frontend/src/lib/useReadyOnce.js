import { useEffect, useState } from "react";

// For a page that should appear whole: false until everything on its first screen has arrived, or until `limit` milliseconds have passed, whichever is first. Once true
// it stays true, so a page never goes back to loading.
export function useReadyOnce(ready, limit = 4000) {
  const [done, setDone] = useState(ready);
  useEffect(() => {
    const late = setTimeout(() => setDone(true), limit);
    return () => clearTimeout(late);
  }, [limit]);
  if (ready && !done) setDone(true);
  return done || ready;
}
