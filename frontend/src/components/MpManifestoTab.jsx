// The Manifesto tab on an MP's page: where a promise their party made has come to a Commons vote, how they voted, in plain words.
import Mark from "./Mark";
import { useState, useEffect, useMemo } from "react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_BODY, FONT_DISPLAY } from "../theme";
import { categoriseBill, isGovernmentBill, matchBillForVote } from "../lib/bills";
import { findManifesto } from "../data/partyManifestos";
import { MANIFESTO_SOURCES } from "../data/partyMatchEvidence";
import { manifestoSectionToBillCategory } from "../lib/manifestoBillMapping";
import { promiseChecks, VERDICTS } from "../lib/promiseChecks";
import { voteSize } from "../lib/voteLines";
import { GlossaryTerm } from "./GlossaryTerm";
import { LoadFailedNote } from "./LoadFailedNote";
import VoteItem from "./VoteItem";
import Unfold from "./Unfold";
import { stillListed } from "../lib/billStatus";
import AiNote from "./AiNote";

const card = { background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: 16, fontFamily: FONT_BODY };
const MARK = { kept: "yes", against: "no", mixed: "mixed", none: "none" };

function PromiseRow({ check, url, party }) {
  return (
    <li className={`vt-promise vt-v-${check.verdict}`}>
      <p className="vt-verdict"><span aria-hidden="true"><Mark kind={MARK[check.verdict]} size={10} /></span>{VERDICTS[check.verdict]}</p>
      <p className="vt-said">
        {check.promise}
        {url && <a href={`${url}#page=${check.page}`} target="_blank" rel="noreferrer">manifesto p. {check.page} ↗</a>}
      </p>
      {check.votes.map((v) => <VoteItem key={v.division_id} vote={v} party={party} />)}
    </li>
  );
}

// What the party said in one policy area, with this MP's votes on bills in that area folded underneath.
function Area({ section, party }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={card}>
      <div style={{ fontWeight: 700, fontSize: 14, color: COLORS.ink, marginBottom: 8 }}>{section.heading}</div>
      <ul style={{ margin: 0, paddingLeft: 18 }}>
        {section.points.map((p, i) => (
          <li key={i} style={{ fontSize: 13, color: COLORS.inkSoft, marginBottom: 4, lineHeight: 1.5 }}>{p}</li>
        ))}
      </ul>
      {section.votes.length > 0 && (
        <>
          <button type="button" className="vt-folder" style={{ marginTop: 8 }} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? "Hide" : "Show"} {section.votes.length} {section.votes.length === 1 ? "vote" : "votes"} on {section.category} bills
          </button>
          <Unfold open={open}>
            <div>{section.votes.map((v) => <VoteItem key={v.division_id} vote={v} party={party} />)}</div>
          </Unfold>
        </>
      )}
    </div>
  );
}

export function ManifestoTabContent({ politician }) {
  const [votes, setVotes] = useState(null);
  const [bills, setBills] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      const [{ data: v, error: ve }, { data: b, error: be }] = await Promise.all([
        supabase.from("voting_records").select("division_id, title, date, voted_aye, voted_with_party_majority, aye_count, no_count, source_url").eq("politician_id", politician.id),
        supabase.from("bills").select("short_title, long_title, sponsoring_department, current_stage"),
      ]);
      if (ve || be) { setFailed(true); return; }
      setVotes(v ?? []);
      setBills(stillListed(b));
    }
    load().catch(() => setFailed(true));
  }, [politician.id]);

  const manifesto = useMemo(() => findManifesto(politician.party), [politician.party]);
  const loading = !failed && (votes === null || bills === null);

  // Promises that came to a vote lead; those this MP never voted on follow.
  const checks = useMemo(() => {
    if (!manifesto || loading || failed) return [];
    const order = { against: 0, mixed: 1, kept: 2, none: 3 };
    return promiseChecks(manifesto.key, votes).sort((a, b) => order[a.verdict] - order[b.verdict]);
  }, [manifesto, votes, loading, failed]);

  const areas = useMemo(() => {
    if (!manifesto?.sections || loading || failed) return [];
    const categorised = bills.filter(isGovernmentBill).map((b) => ({ ...b, category: categoriseBill(b) }));
    return manifesto.sections.map((section) => {
      const category = manifestoSectionToBillCategory(section.heading);
      const related = category
        ? votes
            .filter((v) => voteSize(v.title) !== "procedure" && matchBillForVote(v.title, categorised)?.category.label === category)
            .sort((a, b) => (voteSize(a.title) === "main" ? 0 : 1) - (voteSize(b.title) === "main" ? 0 : 1) || String(b.date).localeCompare(String(a.date)))
        : [];
      return { ...section, category, votes: related };
    });
  }, [manifesto, votes, bills, loading, failed]);

  if (!manifesto) {
    return (
      <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, textAlign: "center", padding: "20px 0" }}>
        No 2024 manifesto on record for {politician.party ?? "this MP's party"}.
      </div>
    );
  }

  const surname = politician.name.split(" ").slice(-1)[0];
  const counts = ["kept", "against", "mixed"].map((k) => [k, checks.filter((c) => c.verdict === k).length]).filter(([, n]) => n > 0);
  const url = MANIFESTO_SOURCES[manifesto.key];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {loading && <div style={{ fontFamily: FONT_BODY, color: COLORS.inkSoft, textAlign: "center", padding: "20px 0" }}>Checking voting history…</div>}
      {failed && <LoadFailedNote item="their voting history" />}

      {!loading && !failed && (
        <div style={{ ...card, boxShadow: `var(--shadow-1), inset 0 3px 0 ${COLORS.accent}` }}>
          <h3 style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 19, color: COLORS.ink }}>Did {surname} vote the way {manifesto.shortName} promised?</h3>
          {counts.length > 0 ? (
            <p className="vt-tally">
              {counts.map(([k, n]) => <span key={k} className={`vt-v-${k}`}><b>{n}</b> {VERDICTS[k].toLowerCase()}</span>)}
            </p>
          ) : (
            <p style={{ fontSize: 13, color: COLORS.inkSoft, lineHeight: 1.55, margin: "8px 0 0" }}>
              {checks.length ? `None of the promises checked here has had a vote from ${surname} yet.` : `No Commons vote has been matched to one of ${manifesto.shortName}'s promises yet.`}
            </p>
          )}
          {checks.length > 0 && <ul className="vt-promises">{checks.map((c) => <PromiseRow key={c.promise} check={c} url={url} party={politician.party} />)}</ul>}
          <p style={{ fontSize: 12, color: COLORS.inkSoft, lineHeight: 1.55, margin: "10px 0 0" }}>
            Only votes that a promise clearly covers are counted, so most promises are not listed. A vote can have more than one reason: an MP may
            support an aim but object to how a bill goes about it.
          </p>
          <AiNote style={{ marginTop: 6 }} />
        </div>
      )}

      <div style={card}>
        <div style={{ fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55 }}>
          {manifesto.shortName}'s {manifesto.manifestoYear} <GlossaryTerm term="Manifesto">manifesto</GlossaryTerm>, <em>{manifesto.manifestoTitle}</em>, summarised in our own words.
        </div>
        <a href={manifesto.manifestoUrl} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: 8, fontWeight: 600, fontSize: 12.5, color: COLORS.accentText }}>
          Read {manifesto.shortName}'s full manifesto ↗
        </a>
      </div>

      {areas.map((section) => <Area key={section.heading} section={section} party={politician.party} />)}

      {!loading && !manifesto.sections && manifesto.highlights?.length > 0 && (
        <div style={card}>
          <div style={{ fontWeight: 700, fontSize: 12, color: COLORS.ink, marginBottom: 10 }}>Key manifesto commitments</div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {manifesto.highlights.map((h, i) => (
              <li key={i} style={{ fontSize: 13, color: COLORS.ink, marginBottom: 6, lineHeight: 1.5 }}>{h}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
