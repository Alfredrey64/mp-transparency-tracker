import { useEffect, useMemo, useState } from "react";
import { supabase } from "../../supabaseClient";
import { departmentHead, matcher } from "../../lib/newsPeople";
import leadersData from "../../data/partyLeaders.json";

const LEADERS = Object.values(leadersData.leaders ?? {}).map((l) => l?.name).filter(Boolean);
let saved = null;

// The MPs table, read once, and what the news page asks of it. Until it arrives, or if it never does, nothing has a face and everything else works.
export function usePeople() {
  const [people, setPeople] = useState(saved ?? []);
  useEffect(() => {
    if (saved) return undefined;
    let alive = true;
    supabase.from("politicians").select("id, name, party_colour, thumbnail_url, cabinet_role").limit(1000)
      .then(({ data }) => {
        if (!data?.length) return;
        saved = data.map((r) => ({ id: r.id, name: r.name, colour: r.party_colour ? `#${String(r.party_colour).replace("#", "")}` : "#667085", photo: r.thumbnail_url, role: r.cabinet_role }));
        if (alive) setPeople(saved);
      }, () => { /* the page works without faces */ });
    return () => { alive = false; };
  }, []);
  return useMemo(() => ({ list: people, about: matcher(people, LEADERS), head: (department) => departmentHead(department, people) }), [people]);
}
