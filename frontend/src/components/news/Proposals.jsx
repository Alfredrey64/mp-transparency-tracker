/** @jsxImportSource react */
import { useEffect, useState } from "react";
import { supabase } from "../../supabaseClient";
import Loading from "../Loading";
import { sectorByKey } from "../../lib/sectors";
import { progressOf } from "../../lib/proposals";
import { isGovernmentBill } from "../../lib/bills";
import { governmentOn } from "../../data/governments";
import { PLAN, PROPOSALS, CHECKED } from "../../data/proposals";
import consultationsData from "../../data/consultations.json";
import SenateStage from "./SenateStage";
import PlanArt from "./PlanArt";
import Track from "./Track";
import BillCards from "./BillCards";
import Announcements from "./Announcements";
import { useEntryDialog } from "../story/useEntryDialog";
import { Out } from "./bits";
import { day } from "./words";

export default function Proposals({ news, people }) {
  const [bills, setBills] = useState(null);
  const [openEntry, entryDialog] = useEntryDialog();
  useEffect(() => {
    let alive = true;
    supabase.from("bills").select("bill_id, short_title, long_title, current_stage, current_house, sponsoring_department, last_updated, is_act, is_defeated, source_url").order("last_updated", { ascending: false }).limit(1000)
      .then(({ data, error }) => { if (alive) setBills(error ? false : data ?? []); }, () => { if (alive) setBills(false); });
    return () => { alive = false; };
  }, []);

  if (bills === null) return <div className="nw-wait"><Loading compact /></div>;

  const today = new Date();
  const changed = governmentOn(today.toISOString().slice(0, 10))?.id !== PLAN.government;
  const context = { bills: bills || [], consultations: consultationsData.items, since: PLAN.announced, today };
  const rows = PROPOSALS.map((p) => ({ ...p, progress: progressOf(p, context), subject: sectorByKey(p.sector) }));
  const senate = rows.find((r) => r.id === "senate");
  const current = (bills || []).filter((b) => isGovernmentBill(b) && !b.is_act && !b.is_defeated).slice(0, 8);
  const open = consultationsData.items.filter((c) => c.closes >= today.toISOString().slice(0, 10)).length;
  const announced = news.data?.government ?? [];

  return (
    <>
      {changed && <p className="nw-warning" role="note">This plan was set out on {day(PLAN.announced)} by the previous government. A new government may have changed or dropped any of it.</p>}
      <SenateStage progress={senate.progress} />

      <h2 className="nw-h">The rest of the ten-year plan</h2>
      <p className="nw-intro">These are promises and proposals from <Out href={PLAN.url}>“{PLAN.name}”</Out>, the government’s plan of {day(PLAN.announced)}. Each moves along when a government bill or consultation about it appears in the records.</p>
      {bills === false && <p className="nw-intro">Parliament’s list of bills can’t be reached just now, so bill stages are not shown.</p>}
      <div className="nw-plans">
        {rows.filter((r) => r.id !== "senate").map((r) => (
          <article key={r.id} className="nw-plan" style={{ "--sc": r.subject.colour }}>
            <PlanArt id={r.id} />
            <p className="nw-meta"><span className="nw-tag">{r.subject.label}</span></p>
            <h3>{r.title}</h3>
            <p className="nw-what">{r.what}</p>
            <p className="nw-due"><span>When</span>{r.progress.overdue ? `Was due: ${r.when}. Check whether it has happened.` : r.when}</p>
            <Track progress={r.progress} />
            <p className="nw-seen">{r.progress.link && <Out href={r.progress.link}>{r.progress.note}</Out>}</p>
            <a className="nw-go" href={`#/${r.page}`}>{r.pageName}</a>
          </article>
        ))}
      </div>

      {current.length > 0 && (
        <>
          <h2 className="nw-h">Government bills that have moved most recently</h2>
          <p className="nw-intro">Each block is one step on the way to becoming law. The one outlined is where the bill is now.</p>
          <BillCards bills={current} people={people.list} open={openEntry} />
          <p><a className="nw-go" href="#/howLawMade">How a bill becomes law</a></p>
        </>
      )}

      {announced.length > 0 && (
        <>
          <h2 className="nw-h">Just announced by the government</h2>
          <Announcements items={announced} head={people.head} open={openEntry} />
        </>
      )}

      {entryDialog}

      <p className="nw-ask"><a className="nw-btn" href="#/getThingsDone/say">{open} consultations are open for your view</a></p>
      <p className="nw-note">The plan’s wording was checked against GOV.UK on {CHECKED}. A proposal is not law until Parliament passes it, and plans can change or be dropped.</p>
    </>
  );
}
