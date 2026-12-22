/** @jsxImportSource react */
import Portrait from "../Portrait";
import STAGES from "../../data/billStages.json";
import SPONSORS from "../../data/billSponsors.json";
import { routeOf, STEPS } from "../../lib/billRouteShort";
import { sectorOf, NO_SECTOR } from "../../lib/sectors";
import { summariseBill } from "../../lib/billSummary";
import { day } from "./words";

// The government bills that moved most recently, each with what it would do, who is in charge of it and how far along the road to law it is. Pressing a card opens the
// same plain-English pop-up a bill has everywhere else on the site.

const stageWords = (b) => {
  if (/royal assent/i.test(b.current_stage ?? "")) return "Passed by both Houses: Royal Assent";
  if (/amendments/i.test(b.current_stage ?? "")) return "Both Houses are settling the final wording";
  return `${b.current_stage ?? "Introduced"}${b.current_house === "Commons" || b.current_house === "Lords" ? `, House of ${b.current_house}` : ""}`;
};

function Road({ bill, today }) {
  const { houses, reached } = routeOf(STAGES[String(bill.bill_id)], bill, today);
  return (
    <div className="nw-road" role="img" aria-label={`${Math.min(reached, 11)} of 11 steps to law reached`}>
      {houses.map((h, hi) => (
        <span key={h} data-house={h}>
          <span>{STEPS.map((step, k) => { const n = hi * STEPS.length + k + 1; return <i key={step} title={`${h}: ${step}`} data-done={n < reached ? "1" : undefined} data-now={n === reached ? "1" : undefined} />; })}</span>
          <small>{h}</small>
        </span>
      ))}
      <span data-house="assent"><span><i data-now={reached >= 11 ? "1" : undefined} /></span><small>Law</small></span>
    </div>
  );
}

// what the pop-up is given for a bill
const billEntry = (b) => ({ id: `bill-${b.bill_id}`, kind: "bill", title: b.short_title, bill: b, h: b.current_house === "Commons" ? "C" : b.current_house === "Lords" ? "L" : undefined, stage: b.current_stage, url: b.source_url });

export default function BillCards({ bills, people, open }) {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <ul className="nw-billcards">
      {bills.map((b) => {
        const sector = sectorOf({ title: b.short_title, bill: b });
        const sponsor = SPONSORS[String(b.bill_id)];
        const mp = sponsor && people.find((p) => p.id === sponsor.id);
        return (
          <li key={b.bill_id} style={{ "--sc": sector.colour }}>
            <div className="nw-who">
              <Portrait name={sponsor?.name ?? b.sponsoring_department} photo={sponsor ? `/portraits/${sponsor.id}.webp` : null} colour={mp?.colour ?? "#667085"} size={52} />
              <p>
                {sponsor ? <><b>{sponsor.name}</b><small>In charge of the bill</small></> : <b>{b.sponsoring_department}</b>}
              </p>
              <span className="nw-date">{day(String(b.last_updated).slice(0, 10))}</span>
            </div>
            <h3><button type="button" className="nw-open" aria-haspopup="dialog" onClick={(e) => open(billEntry(b), e.currentTarget)}>{b.short_title}</button></h3>
            <p className="nw-does">{summariseBill(b).summary}</p>
            <p className="nw-from">{b.sponsoring_department}<span className="nw-tag">{sector.key === NO_SECTOR.key ? "General politics" : sector.label}</span></p>
            <p className="nw-stage">{stageWords(b)}</p>
            <Road bill={b} today={today} />
            <span className="nw-more" aria-hidden="true">What it proposes, in plain English</span>
          </li>
        );
      })}
    </ul>
  );
}
