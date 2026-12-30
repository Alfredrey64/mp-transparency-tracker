import { useState } from "react";
import { COLORS, PAGE_PADDING } from "../theme";
import { PageHeader } from "./shared";
import { IconStand } from "./icons";
import { useDataFile } from "../lib/useDataFile";
import { councilsIndex } from "../lib/dataFiles";
import { nextElectionDay, workingDaysBefore } from "../lib/electionDay";
import { longDate } from "../lib/councils";
import { MP_SALARY } from "../data/referenceFigures";
import { ROLES, COUNCIL_DATES, DATES_SOURCE, RETURN_DAYS, RETURN_SOURCE, spendLimit, depositReturned } from "../data/standRules";
import "../standing.css";
import Glyph from "./Glyph";

const pounds = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;

// ---------- drawings ----------

const Hall = () => (
  <svg viewBox="0 0 120 84" aria-hidden="true" focusable="false">
    <path d="M8 78h104" /><path d="M16 78V40h88v38" /><path d="M10 40 60 14l50 26Z" /><circle cx="60" cy="30" r="5" />
    <path d="M28 50v20M44 50v20M76 50v20M92 50v20" /><path d="M53 78V60a7 7 0 0 1 14 0v18" />
  </svg>
);
const Palace = () => (
  <svg viewBox="0 0 120 84" aria-hidden="true" focusable="false">
    <path d="M6 78h108" /><path d="M14 78V48h64v30" /><path d="M14 48l8-10 8 10 8-10 8 10 8-10 8 10 8-10 8 10" />
    <path d="M84 78V22h20v56" /><path d="M82 22 94 6l12 16Z" /><circle cx="94" cy="34" r="6" /><path d="M94 30v4h3M26 58v12M42 58v12M58 58v12" />
  </svg>
);

// Each person who has to sign, with their line of ink.
function Signers({ names }) {
  return (
    <div className="sf-signers" data-many={names.length > 4 ? "1" : undefined}>
      {names.map((n, i) => (
        <figure key={i} style={{ "--i": i }}>
          <svg viewBox="0 0 44 58" aria-hidden="true" focusable="false">
            <circle cx="22" cy="12" r="9" />
            <path d="M6 40c0-10 7-16 16-16s16 6 16 16v3H6Z" />
            <path className="sf-ink" d="M5 53c4-6 7-6 8 0s5 3 8-2 6-3 7 1 6 2 11-3" />
          </svg>
          <figcaption>{n}</figcaption>
        </figure>
      ))}
    </div>
  );
}

// ---------- the parts that answer back ----------

function CanYou({ role }) {
  const [ticked, setTicked] = useState({});
  const met = role.must.filter((m) => ticked[m.id]).length;
  return (
    <div className="sf-can">
      <div>
        <h3>You need all of these</h3>
        {role.must.map((m) => (
          <label key={m.id} data-on={ticked[m.id] ? "1" : undefined}>
            <input type="checkbox" checked={Boolean(ticked[m.id])} onChange={() => setTicked((t) => ({ ...t, [m.id]: !t[m.id] }))} />
            <span><b>{m.text}</b>{m.small && <small>{m.small}</small>}</span>
          </label>
        ))}
        <p className="sf-verdict" role="status" data-done={met === role.must.length ? "1" : undefined}>
          {met === role.must.length ? "You pass the basic tests. Now check nothing opposite applies to you." : `${met} of ${role.must.length} ticked`}
        </p>
      </div>
      <div className="sf-barred">
        <h3>Any of these rules you out</h3>
        <ul>{role.barred.map((b) => <li key={b}>{b}</li>)}</ul>
        <small>There are a few other cases, so read the full rules before you file.</small>
      </div>
    </div>
  );
}

function Deposit({ role }) {
  const [share, setShare] = useState(8);
  if (!role.deposit) {
    return (
      <div className="sf-free">
        <strong>£0</strong>
        <span>No deposit</span>
      </div>
    );
  }
  const back = depositReturned(share);
  return (
    <div className="sf-deposit" data-back={back ? "1" : "0"}>
      <div className="sf-note" aria-hidden="true"><i /><strong>£500</strong><i /></div>
      <label htmlFor="sf-share">Try a result: you win <b>{share}%</b> of the votes</label>
      <input id="sf-share" type="range" min="0" max="20" step="1" value={share} onChange={(e) => setShare(Number(e.target.value))} />
      <div className="sf-scale" aria-hidden="true"><span style={{ left: "25%" }}>5%</span></div>
      <p role="status">{back ? "You get your £500 back." : "You lose your £500."}</p>
    </div>
  );
}

function Spend({ role }) {
  const s = role.spend;
  const [voters, setVoters] = useState(s.voters.start);
  const [borough, setBorough] = useState(false);
  const each = borough ? s.borough : s.perVoter;
  const total = spendLimit(s, voters, borough);
  return (
    <div className="sf-spend">
      {s.borough && (
        <div className="sf-kind" role="group" aria-label="Kind of seat">
          {[[false, "Mostly countryside (county seat)"], [true, "Mostly town or city (borough seat)"]].map(([v, text]) => <button key={text} type="button" aria-pressed={borough === v} onClick={() => setBorough(v)}>{text}</button>)}
        </div>
      )}
      <label htmlFor="sf-voters">Voters in your {s.borough ? "seat" : "ward"}: <b>{voters.toLocaleString("en-GB")}</b></label>
      <input id="sf-voters" type="range" min={s.voters.min} max={s.voters.max} step={s.voters.step} value={voters} onChange={(e) => setVoters(Number(e.target.value))} />
      <output htmlFor="sf-voters"><strong>{pounds(total)}</strong><span>the most you may spend</span></output>
      <div className="sf-sum" aria-hidden="true">
        <span style={{ flexGrow: s.fixed }}><b>{pounds(s.fixed)}</b>for everyone</span>
        <span style={{ flexGrow: each * voters }}><b>{pounds(each * voters)}</b>{Math.round(each * 100)}p a voter</span>
      </div>
      <p className="sf-sr">{pounds(s.fixed)} plus {Math.round(each * 100)}p for each voter.</p>
    </div>
  );
}

function Dates({ roleKey }) {
  const { data } = useDataFile(councilsIndex);
  if (roleKey === "mp") {
    return (
      <ol className="sf-dates">
        <li><b>Parliament is dissolved</b><span>A general election has no fixed date, so watch for this.</span></li>
        <li><b>Papers in by 4pm</b><span>No later than the sixth working day after that.</span></li>
        <li><b>Polling day</b><span>Stations are open from 7am to 10pm.</span></li>
      </ol>
    );
  }
  const day = data ? nextElectionDay(data.index) : null;
  const england = day?.nations.find((n) => n.name === "England");
  const has = england && england.councils.length > 0;
  return (
    <ol className="sf-dates">
      {COUNCIL_DATES.map((d) => <li key={d.days}><b>{d.label}</b><span>{has ? longDate(workingDaysBefore(day.date, d.days)) : `No later than ${d.days} working days before polling day`}</span></li>)}
      <li><b>Polling day</b><span>{has ? `${day.dateText}. Stations are open from 7am to 10pm.` : "Stations are open from 7am to 10pm."}</span></li>
    </ol>
  );
}

function Job({ role, roleKey }) {
  return (
    <>
      <ul className="sf-job">{role.job.map(([head, text]) => <li key={head}><b>{head}</b><span>{text}</span></li>)}</ul>
      <div className="sf-pay">
        {roleKey === "mp" ? (
          <><strong>{pounds(MP_SALARY.value)}</strong><span>an MP&rsquo;s basic salary a year from April 2026, set by an independent body.</span></>
        ) : (
          <><strong>An allowance</strong><span>{role.pay}</span></>
        )}
      </div>
    </>
  );
}

function Source({ href, children }) {
  return <a className="sf-source" href={href} target="_blank" rel="noreferrer">{children}</a>;
}

export default function StandForElection() {
  const [roleKey, setRoleKey] = useState("councillor");
  const role = ROLES[roleKey];
  const stops = [
    { id: "can", title: "Check you can stand", body: <CanYou key={roleKey} role={role} />, sources: [[role.mustSource, "Who can stand"], [role.barredSource, "Who is ruled out"]] },
    { id: "sign", title: `Collect ${role.signers.length === 10 ? "ten" : "two"} signatures`, text: `${role.signersText} ${role.extra}`, body: <Signers key={roleKey} names={role.signers} />, sources: [[role.signersSource, "The rule on signatures"]] },
    { id: "deposit", title: role.deposit ? "Pay the deposit" : "No deposit to pay", text: role.depositText, body: <Deposit key={roleKey} role={role} />, sources: role.depositSource ? [[role.depositSource, "When a deposit is returned"]] : [] },
    { id: "dates", title: "Hand in your papers on time", text: "Miss the deadline and you cannot stand, whatever the reason.", body: <Dates roleKey={roleKey} />, sources: [[roleKey === "mp" ? "https://www.legislation.gov.uk/ukpga/1983/2/schedule/1/paragraph/1" : DATES_SOURCE, "The timetable"]] },
    { id: "spend", title: "Campaign within the limit", text: "You and your agent must keep to a legal limit on spending.", body: <Spend key={roleKey} role={role} />, sources: [[role.spend.source, "The spending limit"]] },
    { id: "report", title: "Report what you spent", text: `Within ${RETURN_DAYS} days of the result your election agent sends in what was spent, with bills and receipts and a list of donations. This applies whether you won or lost.`, sources: [[RETURN_SOURCE, "The rule on returns"]] },
    { id: "job", title: "If you win", body: <Job role={role} roleKey={roleKey} />, sources: [roleKey === "mp" ? [MP_SALARY.url, "IPSA on MPs' pay"] : [role.paySource, "The rule on allowances"]] },
  ];
  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: PAGE_PADDING, color: COLORS.ink }}>
      <PageHeader icon={IconStand} kicker="Your vote" title="How to stand" subtitle="Anyone who meets the rules can put their name on a ballot paper. Here is the route, step by step." />
      <div className="sf" data-role={roleKey}>
        <div className="sf-pick" role="group" aria-label="What do you want to stand for?">
          {Object.entries(ROLES).map(([key, r]) => (
            <button key={key} type="button" data-key={key} aria-pressed={key === roleKey} onClick={() => setRoleKey(key)}>
              {key === "mp" ? <Palace /> : <Hall />}
              <strong>{r.title}</strong>
              <span>{r.line}</span>
            </button>
          ))}
        </div>
        <p className="sf-where">{role.where}</p>

        <ol className="sf-road">
          {stops.map((stop, i) => (
            <li key={stop.id} id={`sf-${stop.id}`}>
              <span className="sf-pin" aria-hidden="true"><Glyph text={i + 1} /></span>
              <section aria-labelledby={`h-sf-${stop.id}`}>
                <h2 id={`h-sf-${stop.id}`}>{stop.title}</h2>
                {stop.text && <p>{stop.text}</p>}
                {stop.body}
                {stop.sources.length > 0 && <footer>{stop.sources.map(([href, text]) => <Source key={href} href={href}>{text}</Source>)}</footer>}
              </section>
            </li>
          ))}
        </ol>

        <p className="sf-end">This is a summary, not legal advice. Before you stand, ask the elections team at your council, and read <Source href={role.guide[1]}>{role.guide[0]}</Source>. Parties choose their own candidates: to stand for one, ask it how.</p>
      </div>
    </div>
  );
}
