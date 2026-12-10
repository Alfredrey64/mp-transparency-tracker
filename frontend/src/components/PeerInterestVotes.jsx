/** @jsxImportSource react */
import { useEffect, useMemo, useState } from "react";
import { CardShell } from "./MpCards";
import { COLORS, FONT_BODY } from "../theme";
import { formatDate } from "../lib/format";
import { useDataFile } from "../lib/useDataFile";
import { lordsVotes, lordsPeerVotes } from "../lib/dataFiles";
import { loadPeerInterests } from "../lib/lordsInterests";
import { memberAreas, peerInputs } from "../lib/interestFlags";
import { flaggedBills } from "../lib/lordsFlags";
import { supabase } from "../supabaseClient";
import { InterestFlag } from "./InterestFlag";
import { summariseBill } from "../lib/billSummary";
import "../votes.css";

// On a peer's profile: the votes they cast on a bill in an area where they declare an interest, with the entries that make it so. It shows an overlap with the register, nothing more.

const small = { fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55 };
let billsPromise = null;
const loadBills = () => {
  billsPromise ??= supabase.from("bills").select("bill_id, short_title, long_title, sponsoring_department, current_stage, current_house, is_act, is_defeated, source_url").then(({ data, error }) => { if (error) throw error; return data ?? []; }).catch((err) => { billsPromise = null; throw err; });
  return billsPromise;
};

const SIDE = { c: "Content (for)", n: "Not content (against)" };

export default function PeerInterestVotes({ peer }) {
  const { data: votes } = useDataFile(lordsVotes);
  const { data: peerVotes } = useDataFile(lordsPeerVotes);
  const [state, setState] = useState({ id: null, entry: null, bills: null, failed: false });
  useEffect(() => {
    let live = true;
    Promise.all([loadPeerInterests(peer.id), loadBills()])
      .then(([entry, bills]) => live && setState({ id: peer.id, entry, bills, failed: false }))
      .catch(() => live && setState({ id: peer.id, entry: null, bills: null, failed: true }));
    return () => { live = false; };
  }, [peer.id]);
  const mine = state.id === peer.id ? state : null;
  const areas = useMemo(() => (mine?.entry ? memberAreas(peerInputs(mine.entry)) : null), [mine]);
  const flagged = useMemo(
    () => (mine?.bills && votes && peerVotes ? flaggedBills({ peerId: peer.id, areas, peerVotes, votes, bills: mine.bills }) : null),
    [mine, votes, peerVotes, areas, peer.id],
  );
  const voted = peerVotes?.v?.[String(peer.id)];
  // Nothing to say for a peer who has not voted in the last year, or declares nothing that could be placed.
  if (!voted || !areas?.size) return null;
  if (!flagged) return null;
  return (
    <CardShell title="Votes on subjects they declare an interest in">
      {flagged.length === 0 ? (
        <p style={{ ...small, margin: 0 }}>In the last 12 months, none of {peer.name}'s votes were on a government bill in an area where they declare an interest on the register.</p>
      ) : (
        <>
          <p style={{ ...small, margin: "0 0 10px" }}>
            {flagged.length === 1 ? "1 bill" : `${flagged.length} bills`} {peer.name} voted on in the last 12 months {flagged.length === 1 ? "is" : "are"} in an area where they declare an interest. This is an overlap with the register, not a finding that any vote was influenced.
          </p>
          <div style={{ display: "grid", gap: 14 }}>
            {flagged.map((f) => (
              <div key={f.bill} className="vf-bill">
                <h4 className="vf-bill-title">{f.bill}</h4>
                <ul className="vf-votes">
                  {f.votes.slice(0, 6).map((v) => (
                    <li key={v.id}><span className={`vf-side vf-side-${v.side}`}>{SIDE[v.side]}</span><span>{formatDate(v.date)}{v.note ? `: ${v.note.length > 110 ? `${v.note.slice(0, 107).replace(/\s+\S*$/, "")}…` : v.note}` : ""}</span></li>
                  ))}
                </ul>
                {f.votes.length > 6 && <p style={{ ...small, margin: "2px 0 0" }}>and {f.votes.length - 6} more votes on this bill.</p>}
                <InterestFlag reasons={f.reasons} area={f.area} who={peer.name} summary={summariseBill(f.row)?.summary ?? null} />
              </div>
            ))}
          </div>
        </>
      )}
    </CardShell>
  );
}
