import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

// MPs are linked to their profile by the id Parliament gives them; the site keeps its own number, so one short list is asked for the first time an MP is shown.
export function useMpPages(enabled) {
  const [ids, setIds] = useState(null);
  useEffect(() => {
    if (!enabled || ids) return undefined;
    let live = true;
    supabase.from("politicians").select("id, parliament_member_id").then(({ data }) => { if (live && data) setIds(new Map(data.map((r) => [r.parliament_member_id, r.id]))); });
    return () => { live = false; };
  }, [enabled, ids]);
  return ids;
}

