/** @jsxImportSource react */
import { useEffect, useRef, useState } from "react";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import { supabase } from "../supabaseClient";
import { fetchAllRows } from "../lib/supabasePagination";
import { uniqueEntries } from "../lib/registerRows";
import { exactPounds, formatDate, shortCategory } from "../lib/format";
import { organisationsIn, roleNote } from "../lib/organisationMatch";
import { KIND_COLOURS, jobsOf } from "../lib/ministersView";
import matches from "../data/organisationMatches.json";
import saved from "../data/organisations.json";
import CloseX from "./CloseX";
import "../entries.css";

// The box that opens when an entry on a minister's list is pressed: what the list says, what that sort of entry is, what the organisation in it is (a hand-matched encyclopaedia
// opening, never a guess: see fetch-organisations.js), and, for a minister who is also an MP, anything in their Commons register that comes from the same organisation.

const KIND_NOTES = {
  financial: "A financial interest the minister declared. The list gives no value.",
  directorships: "A company directorship the minister declared.",
  family: "An interest of a relative, declared because it could be seen to matter to the minister's work. It is not the minister's own.",
  appointments: "A public appointment the minister declared.",
  charities: "A charity or other organisation the minister is connected to. The list gives no amounts, so it shows no money paid either way.",
  constituency: "Something in the minister's own constituency, declared so that it is in the open. It is not a payment.",
  previous: "A job or role held before, or apart from, the ministerial post. The list gives no pay.",
  unions: "A trade union or group the minister belongs to. The list gives no amounts, so it shows no money paid either way.",
  other: "Another interest the government's adviser judged worth declaring. The list gives no amounts.",
};
// Where money from the same organisation would mean something. A relative's employer or a business in the constituency is not the minister's own connection.
const WITH_MONEY = ["charities", "unions", "other", "previous", "directorships"];

const nameOf = (article) => article.replace(/ \([^)]*\)$/, "");
const articleUrl = (page) => `https://en.wikipedia.org/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`;
const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>;

function RegisterMoney({ memberId, articles }) {
  const [state, setState] = useState({ rows: null, failed: false });
  useEffect(() => {
    let live = true;
    (async () => {
      const { data: mp, error } = await supabase.from("politicians").select("id").eq("parliament_member_id", memberId).maybeSingle();
      if (error) throw error;
      const all = mp ? await fetchAllRows(() => supabase.from("financial_interests").select("*").eq("politician_id", mp.id).order("id")) : [];
      const rows = uniqueEntries(all).filter((r) => organisationsIn(r.donor_name, matches).some((a) => articles.includes(a))).sort((a, b) => String(b.date_registered).localeCompare(String(a.date_registered)));
      if (live) setState({ rows, failed: false });
    })().catch(() => { if (live) setState({ rows: null, failed: true }); });
    return () => { live = false; };
  }, [memberId, articles]);
  const who = articles.map(nameOf).join(" or ");
  return (
    <section aria-live="polite">
      <h3>In their register of interests as an MP</h3>
      {state.failed && <p>Their register could not be loaded just now.</p>}
      {!state.failed && !state.rows && <p>Looking…</p>}
      {state.rows?.length === 0 && <p>No entry naming {who} was found in the site&apos;s copy of their Commons register, which only holds gifts and payments above set amounts.</p>}
      {state.rows?.length > 0 && (
        <>
          <p>{state.rows.length === 1 ? "One entry names" : `${state.rows.length} entries name`} {who}{state.rows.length > 6 ? ". The newest six:" : "."}</p>
          <ul className="org-money">
            {state.rows.slice(0, 6).map((r) => (
              <li key={r.id}>
                <b>{r.value_amount ? exactPounds(Number(r.value_amount)) : "No amount given"}</b>
                <span>{shortCategory(r.category)}{r.date_registered ? `, registered ${formatDate(r.date_registered)}` : ""}</span>
                {r.source_url && <a href={r.source_url} target="_blank" rel="noreferrer">Source ↗{NEW_TAB}</a>}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default function OrgDialog({ entry, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });
  const { line, kind, title, minister } = entry;
  const [articles] = useState(() => organisationsIn(line, matches).filter((a) => saved.notes[a]));
  const role = roleNote(line);
  return (
    <div className="en-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="en-box org-box" role="dialog" aria-modal="true" aria-labelledby="org-h" tabIndex={-1} style={{ "--ec": KIND_COLOURS[kind] }}>
        <div className="en-top">
          <span className="en-label">{title}</span>
          <button ref={closeRef} type="button" className="en-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </div>
        <div>
          <h2 id="org-h" data-long={line.length > 90 || undefined}>{line}</h2>
          <p className="en-sub">{minister.name}, {jobsOf(minister).join("; and ")}</p>
        </div>
        <section>
          <h3>What this entry is</h3>
          <p>{KIND_NOTES[kind] ?? KIND_NOTES.other}{role ? ` ${role}` : ""}</p>
        </section>
        {articles.map((a) => (
          <section key={a}>
            <h3>About {nameOf(saved.notes[a].page)}</h3>
            <p>{saved.notes[a].text}</p>
            <p className="en-sub">From <a href={articleUrl(saved.notes[a].page)} target="_blank" rel="noreferrer">Wikipedia&apos;s article ↗{NEW_TAB}</a>, free to reuse under CC BY-SA 4.0.</p>
          </section>
        ))}
        {articles.length === 0 && (
          <section>
            <h3>About the organisation</h3>
            <p>The site holds no checked description for this one, so it shows none rather than guess. <a href={`https://duckduckgo.com/?q=${encodeURIComponent(line)}`} target="_blank" rel="noreferrer">Search the web for it ↗{NEW_TAB}</a></p>
          </section>
        )}
        {articles.length > 0 && minister.house === 1 && minister.id && WITH_MONEY.includes(kind) && <RegisterMoney memberId={minister.id} articles={articles} />}
        <p className="en-sub">The heading is the entry as the government&apos;s list words it. Declaring an interest is not evidence of influence.</p>
      </div>
    </div>
  );
}
