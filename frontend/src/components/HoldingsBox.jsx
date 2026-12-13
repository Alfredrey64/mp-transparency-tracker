/** @jsxImportSource react */
import FoldList from "./FoldList";
import { useEffect, useMemo, useState } from "react";
import { CardShell } from "./MpCards";
import { COLORS, FONT_BODY, FONT_DISPLAY } from "../theme";
import { formatDate } from "../lib/format";
import { useDataFile } from "../lib/useDataFile";
import { shareholdings } from "../lib/dataFiles";
import { expand, KIND_SHORT } from "../lib/holdingsView";
import { useAbout } from "./useAbout";
import AboutName from "./AboutName";
import { loadPeerInterests, LORDS_SECTIONS, isDirectorship, splitEnded } from "../lib/lordsInterests";

// The "Shares and investments" and "Declared interests" cards on a member's profile. MPs' shares come from data/shareholdings.json; a peer's shares and everything else on the
// Lords register come from their own file in data/lordsInterests/. Both are written by fetch-shareholdings.js from Parliament's registers. Neither register gives the value of
// a holding, so none is shown: what is shown is the register's own line and the threshold it had to pass to be declared.

const small = { fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, lineHeight: 1.5 };
const pill = (bg, fg) => ({ display: "inline-flex", alignItems: "center", verticalAlign: "middle", fontFamily: FONT_BODY, fontSize: 11.5, fontWeight: 700, lineHeight: 1.4, padding: "3px 10px", borderRadius: 999, background: bg, color: fg, whiteSpace: "nowrap" });

const FIRST = 8;

const RULE = {
  C: "An MP must register a shareholding of more than 15% of a company, or any other holding worth more than £70,000.",
  L: "A peer must register a shareholding that gives a controlling interest or is worth more than £100,000, and private equity or company bonds worth more than £100,000.",
};

function Holding({ h, last, open }) {
  const over = Boolean(h.ended);
  return (
    <li style={{ padding: "10px 0", borderBottom: last ? "none" : `1px solid ${COLORS.hairline}`, opacity: over ? 0.62 : 1 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "6px 10px" }}>
        <AboutName name={h.name} kind="company" description={h.description} open={open} register={[...(h.kind && KIND_SHORT[h.kind] ? [["Why it is declared", KIND_SHORT[h.kind]]] : []), ...(h.description ? [["Register entry", h.description]] : [])]} more={[{ text: "Look up on the Shares page", href: "#/shareholdings" }]} style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 14, lineHeight: 1.4, color: COLORS.ink }}>{h.name}</AboutName>
        {h.kind && KIND_SHORT[h.kind] && <span style={pill("#B7791F1f", "#7A4F0C")}>{KIND_SHORT[h.kind]}</span>}
        {h.jointly && <span style={pill(`${COLORS.inkSoft}1f`, COLORS.inkSoft)}>Held jointly</span>}
        {over && <span style={pill(`${COLORS.inkSoft}1f`, COLORS.inkSoft)}>{h.ended === "unknown" ? "Ended" : `Ended ${formatDate(h.ended)}`}</span>}
      </div>
      {h.description && <div style={{ ...small, marginTop: 2 }}>{h.description}</div>}
    </li>
  );
}

// The shares card: rows are { name, description, kind, ended, on, jointly }.
function SharesCard({ rows, house, state, who }) {
  const { current, ended } = useMemo(() => splitEnded(rows ?? [], "ended"), [rows]);
  // A long list opens at the first eight, so the rest of the profile is not pushed far down the page.
  const [all, setAll] = useState(false);
  const [openAbout, aboutDialog] = useAbout();
  const shown = all ? current : current.slice(0, FIRST);
  return (
    <CardShell title="Shares and investments">
      {state === "loading" && <div style={small}>Loading shares and investments…</div>}
      {state === "failed" && <div style={small}>The register of shares could not be loaded just now. Reload to try again.</div>}
      {state === "ready" && (
        <>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 34, fontWeight: 700, color: COLORS.ink, lineHeight: 1 }}>{current.length}</span>
            <span style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft }}>
              {current.length === 1 ? "holding declared" : "holdings declared"}{ended.length ? `, and ${ended.length} that ${ended.length === 1 ? "has" : "have"} ended` : ""}
            </span>
          </div>
          {current.length === 0 && ended.length === 0 && <div style={{ ...small, fontSize: 13 }}>{who} has no shares or investments on the {house === "C" ? "Commons" : "Lords"} register.</div>}
          {current.length > 0 && <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{shown.map((h, i) => <Holding key={`${h.name}${i}`} h={h} open={openAbout} last={i === shown.length - 1} />)}</ul>}
          {current.length > FIRST && (
            <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} style={{ marginTop: 8, fontFamily: FONT_BODY, fontSize: 13, fontWeight: 700, color: COLORS.ink, background: `${COLORS.accent}14`, border: `1px solid ${COLORS.accent}40`, borderRadius: 999, padding: "7px 16px", cursor: "pointer", minHeight: 36 }}>
              {all ? "Show fewer" : `Show all ${current.length} holdings`}
            </button>
          )}
          {ended.length > 0 && (
            <details style={{ marginTop: 8 }}>
              <summary style={{ ...small, cursor: "pointer", fontWeight: 700, color: COLORS.ink }}>Holdings that have ended ({ended.length})</summary>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>{ended.map((h, i) => <Holding key={`${h.name}${i}`} h={h} open={openAbout} last={i === ended.length - 1} />)}</ul>
            </details>
          )}
          <div style={{ ...small, marginTop: 10 }}>
            <strong style={{ color: COLORS.ink }}>How much?</strong> The register does not say. Each holding is listed because it passed a minimum size, shown beside it. {RULE[house]}{" "}
            <a href="#/shareholdings" style={{ color: COLORS.ink, fontWeight: 600 }}>Look up a company across both Houses</a>
          </div>
        </>
      )}
      {aboutDialog}
    </CardShell>
  );
}

// An MP's page. The MP's Parliament id is on the politician row; the file lists MPs by that id.
export function MpSharesBox({ politician }) {
  const { data, failed } = useDataFile(shareholdings);
  const rows = useMemo(() => {
    if (!data || !politician?.parliament_member_id) return [];
    const view = expand(data);
    const person = view.people.find((p) => p.house === "C" && String(p.id) === String(politician.parliament_member_id));
    return person ? view.rows.filter((r) => r.p === person.i).map((r) => ({ name: r.company, description: r.description, kind: r.kind, ended: r.ended, on: r.on, jointly: r.jointly })) : [];
  }, [data, politician]);
  if (!politician?.parliament_member_id) return null;
  return <SharesCard rows={rows} house="C" state={failed ? "failed" : data ? "ready" : "loading"} who={politician.name ?? "This MP"} />;
}

function Entry({ text, ended, tag, last }) {
  return (
    <li style={{ padding: "8px 0", borderBottom: last ? "none" : `1px solid ${COLORS.hairline}`, opacity: ended ? 0.62 : 1 }}>
      <span style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.ink, lineHeight: 1.5 }}>{text}</span>{" "}
      {tag && <span style={pill("#2C7DA01f", "#1B5A78")} title="The entry names a director role">Director</span>}{" "}
      {ended && <span style={pill(`${COLORS.inkSoft}1f`, COLORS.inkSoft)}>{ended === "unknown" ? "Ended" : `Ended ${formatDate(ended)}`}</span>}
    </li>
  );
}

function Section({ meta, entries }) {
  const { current, ended } = splitEnded(entries, 1);
  const ordered = [...current, ...ended];
  const directors = meta.key === "employment" ? entries.filter((e) => isDirectorship(e[0]) && !e[1]).length : 0;
  return (
    <details open={meta.key === "employment" || undefined} style={{ borderTop: `1px solid ${COLORS.hairline}`, padding: "8px 0" }}>
      <summary style={{ cursor: "pointer", fontFamily: FONT_BODY, fontWeight: 700, fontSize: 14, color: COLORS.ink, display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 10px" }}>
        <span>{meta.title}</span>
        <span style={pill(`${COLORS.accent}1a`, COLORS.accentText ?? COLORS.accent)}>{current.length}{ended.length ? ` + ${ended.length} ended` : ""}</span>
        {directors > 0 && <span style={pill("#2C7DA01f", "#1B5A78")}>{directors} {directors === 1 ? "directorship" : "directorships"}</span>}
      </summary>
      <div style={{ ...small, margin: "4px 0 2px" }}>{meta.plain}</div>
      <FoldList as="ul" style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {ordered.map((e, i) => <Entry key={i} text={e[0]} ended={e[1]} tag={meta.key === "employment" && isDirectorship(e[0])} last={i === ordered.length - 1} />)}
      </FoldList>
    </details>
  );
}

// A peer's page: the shares card and the card of everything else on the Lords register.
export function PeerInterestCards({ peer }) {
  // The answer is kept with the peer it belongs to, so moving to another peer shows "loading" at once instead of the last peer's lines.
  const [answer, setAnswer] = useState({ id: null, status: "loading", data: null });
  useEffect(() => {
    let live = true;
    loadPeerInterests(peer.id)
      .then((data) => live && setAnswer({ id: peer.id, status: "ready", data }))
      .catch(() => live && setAnswer({ id: peer.id, status: "failed", data: null }));
    return () => { live = false; };
  }, [peer.id]);
  const { status, data } = answer.id === peer.id ? answer : { status: "loading", data: null };
  const shares = (data?.shares ?? []).map(([name, description, kind, ended, on]) => ({ name, description, kind, ended, on }));
  const sections = data ? LORDS_SECTIONS.map((meta) => ({ meta, entries: data[meta.key] ?? [] })).filter((s) => s.entries.length) : [];
  const register = `https://members.parliament.uk/member/${peer.id}/registeredinterests`;
  return (
    <>
      <SharesCard rows={shares} house="L" state={status} who={peer.name ?? "This peer"} />
      <CardShell title="Declared interests">
        {status === "loading" && <div style={small}>Loading declared interests…</div>}
        {status === "failed" && <div style={small}>The register could not be loaded just now. Reload to try again, or <a href={register} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>read it on Parliament's site</a>.</div>}
        {status === "ready" && !data && <div style={{ ...small, fontSize: 13 }}>The Register of Lords' Interests has no entry for this peer yet.</div>}
        {status === "ready" && data?.nil && <div style={{ ...small, fontSize: 13 }}>This peer's register entry says they have no registrable interests.</div>}
        {status === "ready" && sections.length > 0 && (
          <>
            <div style={{ ...small, marginBottom: 6 }}>Paid work and directorships, property, sponsorship, gifts, trips and anything else the peer has registered, in the register's own words. The register gives no amounts.</div>
            {sections.map((s) => <Section key={s.meta.key} meta={s.meta} entries={s.entries} />)}
          </>
        )}
        {status === "ready" && (
          <div style={{ ...small, marginTop: 10 }}>
            <a href={register} target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>The peer's entry on Parliament's register ↗</a>
          </div>
        )}
      </CardShell>
    </>
  );
}
