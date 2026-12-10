import { useMemo, useState } from "react";
import { m as motion } from "motion/react";
import { COLORS, FONT_BODY, FONT_DISPLAY } from "../theme";
import { matchBillForVote, categoriseBill, isGovernmentBill } from "../lib/bills";
import { explainDivision } from "../lib/divisionExplainer";
import { voteSize } from "../lib/voteLines";
import { summariseBill, billSearchUrl } from "../lib/billSummary";
import VoteItem from "./VoteItem";
import Unfold from "./Unfold";
import BillMore from "./BillMore";
import AiNote from "./AiNote";
import { InterestFlag, InterestSummary } from "./InterestFlag";
import { reasonsFor } from "../lib/interestFlags";

// One MP's votes, grouped by bill so a bill with twenty votes is one card. The votes on the whole bill come first; votes on single changes to it
// are folded away when there are more than a few, and votes about how debates are run are kept together at the end.

const SHOWN = 3;

function Fold({ label, rows, party }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="vt-folder" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? "Hide" : "Show"} {label}</button>
      <Unfold open={open}>
        <div>{rows.map((v) => <VoteItem key={v.id} vote={v} party={party} />)}</div>
      </Unfold>
    </>
  );
}

const card = { background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14 };
const rise = (index) => ({ initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: Math.min(index, 8) * 0.03 } });

function BillCard({ group, bill, party, index, areas }) {
  const area = bill && areas && isGovernmentBill(bill) ? categoriseBill(bill).label : null;
  const reasons = reasonsFor(areas, area);
  const info = bill ? summariseBill(bill) : null;
  const main = group.rows.filter((v) => voteSize(v.title) === "main");
  const rest = group.rows.filter((v) => voteSize(v.title) !== "main");
  // With no vote on the whole bill, a few of the others are shown so that the card is never just a button.
  const shown = main.length ? main : rest.slice(0, SHOWN);
  const folded = main.length ? (rest.length > 1 ? rest : []) : rest.slice(SHOWN);
  const always = main.length && rest.length === 1 ? [...main, ...rest] : shown;
  return (
    <motion.div {...rise(index)} style={{ ...card, padding: "16px 18px" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 18, color: COLORS.ink, lineHeight: 1.3 }}>{group.billName}</div>
      {info?.summary && <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.6, marginTop: 5 }}>{info.summary}</div>}
      {info?.context && <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 4 }}>{info.context}</div>}
      {reasons.length > 0 && <InterestFlag reasons={reasons} area={area} />}
      {bill && <BillMore bill={bill} />}
      <a href={info?.url ?? billSearchUrl(group.billName)} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 6, marginBottom: 6, fontFamily: FONT_BODY, fontSize: 12, fontWeight: 700, color: COLORS.accentText }}>
        {info ? "Read about this bill ↗" : "Find this bill on Parliament's site ↗"}
      </a>
      <div style={{ fontFamily: FONT_BODY }}>
        {always.map((v) => <VoteItem key={v.id} vote={v} party={party} />)}
        {folded.length > 0 && <Fold label={`${folded.length} ${main.length ? "votes on changes to it" : "more votes on changes to it"}`} rows={folded} party={party} />}
      </div>
    </motion.div>
  );
}

export default function VoteHistory({ votes, bills, party, areas = null }) {
  const { groups, procedure } = useMemo(() => {
    const order = [];
    const byKey = new Map();
    const procedure = [];
    for (const vote of votes) {
      if (voteSize(vote.title) === "procedure") {
        procedure.push(vote);
        continue;
      }
      const billName = explainDivision(vote.title)?.billName;
      const key = billName ? `bill:${billName}` : `solo:${vote.id}`;
      if (!byKey.has(key)) {
        const group = { key, billName: billName ?? null, rows: [], firstTitle: vote.title };
        byKey.set(key, group);
        order.push(group);
      }
      byKey.get(key).rows.push(vote);
    }
    return { groups: order, procedure };
  }, [votes]);

  // Bills on the list that sit in an area where the member declares something.
  const flagged = useMemo(() => {
    if (!areas?.size) return { n: 0, areas: [] };
    const hit = groups.filter((g) => g.billName).map((g) => matchBillForVote(g.firstTitle, bills)).filter((b) => b && isGovernmentBill(b) && reasonsFor(areas, categoriseBill(b).label).length > 0);
    return { n: hit.length, areas: [...new Set(hit.map((b) => categoriseBill(b).label))] };
  }, [groups, bills, areas]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <AiNote />
      <InterestSummary flagged={flagged.n} total={groups.filter((g) => g.billName).length} areas={flagged.areas} />
      {groups.map((g, i) =>
        g.billName ? (
          <BillCard key={g.key} group={g} bill={matchBillForVote(g.firstTitle, bills)} party={party} index={i} areas={areas} />
        ) : (
          <motion.div key={g.key} {...rise(i)} style={{ ...card, padding: "4px 18px", fontFamily: FONT_BODY }}>
            <VoteItem vote={g.rows[0]} party={party} />
          </motion.div>
        )
      )}
      {procedure.length > 0 && (
        <div style={{ ...card, padding: "0 18px", fontFamily: FONT_BODY }}>
          <Fold label={`${procedure.length} ${procedure.length === 1 ? "vote" : "votes"} about how debates are run`} rows={procedure} party={party} />
        </div>
      )}
    </div>
  );
}
