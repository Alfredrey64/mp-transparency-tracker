/** @jsxImportSource react */
import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import { useInView } from "../../lib/useInView";
import { markEntries } from "../../lib/registerDetails";
import { EMPLOYED, LOBBYING, familyLines, mpCount } from "../../lib/familyDeclared";
import FoldList from "../FoldList";
import Loading from "../Loading";
import { LoadFailedNote } from "../LoadFailedNote";
import { HolderFace } from "./HoldingsBits";

// Why the family interests on this page are ministers' only, and what there is for everyone else: what each House asks for, then every MP who has a relative on the Commons
// register, either working for them or in lobbying. Read live from the same records as the MPs' own pages.

const WHO = [
  { key: "ministers", title: "Ministers", text: "The list above. It includes the relevant interests of a spouse, partner or close family member, where the adviser judges them relevant to the minister's job.", colour: "#7C5CD6" },
  { key: "mps", title: "All MPs", text: "Only two kinds of family entry: a relative the MP employs and pays from Parliament's expenses, and a relative who works in lobbying, if the MP knows of it. There is no general list of what an MP's family do or own, though shares or property an MP holds with, or on behalf of, a partner or child must be declared like the MP's own.", colour: "#2C7DA0" },
  { key: "peers", title: "Peers", text: "The Lords register has no section for family members. Shares a peer holds with, or on behalf of, a spouse, partner or dependent child count as the peer's, and some gifts to and visits by a spouse or partner must be registered.", colour: "#B7791F" },
];

const KINDS = [
  { key: EMPLOYED, label: "Work for their MP" },
  { key: LOBBYING, label: "Work in lobbying" },
];

async function load() {
  const { data: rows, error } = await supabase.from("financial_interests").select("id, politician_id, category, summary, source_url, parliament_interest_id").in("category", [EMPLOYED, LOBBYING]);
  if (error) throw error;
  const ids = [...new Set((rows ?? []).map((r) => r.politician_id))];
  const [marked, mps] = await Promise.all([
    markEntries(rows, { all: true }),
    ids.length ? supabase.from("politicians").select("id, name, party, parliament_member_id").in("id", ids) : { data: [] },
  ]);
  if (mps.error) throw mps.error;
  return { rows: marked, people: new Map((mps.data ?? []).map((p) => [p.id, p])) };
}

export default function FamilyDeclared() {
  const [ref, seen] = useInView(0.05);
  const [state, setState] = useState({ data: null, failed: false });
  const [kind, setKind] = useState(EMPLOYED);
  useEffect(() => {
    if (!seen) return undefined;
    let here = true;
    load().then((data) => here && setState({ data, failed: false })).catch(() => here && setState({ data: null, failed: true }));
    return () => { here = false; };
  }, [seen]);

  const lines = state.data ? Object.fromEntries(KINDS.map((k) => [k.key, familyLines(state.data.rows, state.data.people, k.key)])) : null;

  return (
    <div ref={ref} className="fam">
      <ul className="fam-who">
        {WHO.map((w) => (
          <li key={w.key} style={{ "--c": w.colour }}><h3>{w.title}</h3><p>{w.text}</p></li>
        ))}
      </ul>

      <h3 className="fam-title">MPs with a relative on the register</h3>
      {!lines && (state.failed ? <LoadFailedNote item="the MPs' family entries" /> : <div className="fam-wait"><Loading compact /></div>)}
      {lines && (
        <>
          <div className="fam-tabs" role="group" aria-label="Which kind of entry">
            {KINDS.map((k) => (
              <button key={k.key} type="button" aria-pressed={kind === k.key} onClick={() => setKind(k.key)}>
                {k.label} <b>{mpCount(lines[k.key])}</b><span className="sr-only"> MPs</span>
              </button>
            ))}
          </div>
          <FoldList key={kind} count={6} noun="entries" as="ul" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {lines[kind].map((line) => (
              <li key={line.id} className="fam-line">
                <a href={`#/mp/${line.mp.id}`} className="fam-mp">
                  <HolderFace person={{ house: "C", id: line.mp.parliament_member_id, name: line.mp.name }} size={44} />
                  <span><b>{line.mp.name}</b><small>{line.mp.party}</small></span>
                </a>
                <p>
                  <b>{line.name}</b>
                  <span>{[line.relationship, line.job].filter(Boolean).join(", ") || "Details are on the MP's page"}</span>
                  {line.employer && <span>Employer: {line.employer}</span>}
                </p>
              </li>
            ))}
          </FoldList>
          <p className="st-note">These are the register&apos;s own words. Employing a relative or having one who lobbies is declared so that it can be seen; an entry here is not a sign of anything wrong. Entries the register marks as ended are left out.</p>
        </>
      )}
    </div>
  );
}
