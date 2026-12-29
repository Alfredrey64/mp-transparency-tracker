// One of the longer files the In the news page fetches when first asked (see lib/newsDossiers.js).
import { useEffect, useState } from "react";
import { loadDossiers, loadedDossiers } from "../../lib/newsDossiers";

export function useDossier(kind) {
  const [all, setAll] = useState(() => loadedDossiers(kind));
  useEffect(() => {
    let live = true;
    loadDossiers(kind).then((data) => { if (live) setAll(data); }).catch(() => {}); // the short text above still stands
    return () => { live = false; };
  }, [kind]);
  return all;
}
