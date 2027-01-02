/** @jsxImportSource react */
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import codes from "../data/sicCodes.json";
import { noOwners, onFile, owners, standing, summary, yearsSince, clientWord } from "../lib/lobbyFirm";
import { companyFacts } from "../lib/companyFacts";
import { formatDate } from "../lib/format";
import { lobbyPerson, personInitials } from "../lib/lobbyPeople";
import { useDialog } from "../lib/useDialog";
import { useExit } from "../lib/useExit";
import CloseX from "./CloseX";
import "../moneypop.css";
import "./lobbyfirm.css";

const Away = () => <span className="sr-only"> (opens in a new tab)</span>;
const ICONS = {
  clients: "M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM3 20c0-4 2.500-6 6-6s6 2 6 6M17 11.500a3 3 0 1 0-1-5.800M17 14.500c2.500.4 4 2.200 4 5.500",
  age: "M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  code: "M12 3l8 3v6c0 4.800-3.200 8-8 9.500C7.200 20 4 16.800 4 12V6zM8.500 12l2.500 2.500 4.500-5",
};
const Glyph = ({ d }) => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// A person's picture where there is a checked one, and their initials where there is not.
function Who({ found, name }) {
  const [broken, setBroken] = useState(false);
  return (
    <span className="lfb-face" aria-hidden="true">
      {found && !broken ? <img src={found.photo} alt="" width="52" height="52" decoding="async" onError={() => setBroken(true)} /> : personInitials(name)}
    </span>
  );
}

// The box that opens from a firm on the Paid lobbyists page: who owns and runs it, what it does, how it operates and who it lobbied for in the latest quarter.
//   firm: its saved profile; mark: the picture or initials drawn on its card; investigation: the Registrar's case about it, if the page tells one.
export default function LobbyFirmBox({ name, firm, since, focus, kind, colour, mark, investigation, allCounts, checkedOn, onClose, returnFocusRef }) {
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const [closing, close] = useExit(onClose);
  useDialog({ open: true, onClose: close, panelRef, returnFocusRef, initialFocusRef: closeRef });

  const company = firm?.company;
  const held = owners(company);
  const partnership = company?.type === "llp";
  const runners = company?.directors?.length ? company.directors.map((n) => [n, partnership ? "Member (partner)" : "Director"]) : firm?.people ?? [];
  const more = company?.directors?.length ? company.moreDirectors : firm?.morePeople;
  const clients = firm?.clients ?? [];
  const facts = companyFacts(company);
  const business = onFile(company, codes);
  const place = firm?.quarter ? standing(clients.length, allCounts) : null;
  // one credit for each picture, however many ways the person's name is written
  const credits = [...new Map([...runners.map(([n]) => n), ...held.map((o) => o.name)].map((n) => [lobbyPerson(name, n), n]).filter(([p]) => p).map(([p, n]) => [p.photo, [n, p]])).values()];
  const stats = !firm ? [] : [
    firm.quarter && { icon: "clients", value: clients.length, label: `${clients.length === 1 ? "client" : "clients"} declared, ${firm.quarter}` },
    company?.made && { icon: "age", value: Math.max(0, yearsSince(company.made)), label: "years since the company was set up" },
    typeof firm.code === "boolean" && { icon: "code", value: firm.code ? "Yes" : "No", label: "signed up to a code of conduct" },
  ].filter(Boolean);

  return createPortal(
    <div className="mp-layer" data-closing={closing || undefined} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
      <div ref={panelRef} className="mp-box lfb" role="dialog" aria-modal="true" aria-labelledby="lfb-h" tabIndex={-1} style={{ "--c": colour }}>
        <header className="mp-top">
          {mark}
          <div className="lfb-title">
            <p className="mp-side">{kind ?? "Consultant lobbyist"}</p>
            <h2 id="lfb-h">{name}</h2>
            <p className="mp-side" style={{ margin: "6px 0 0" }}>On the register since {since}</p>
          </div>
          <button ref={closeRef} type="button" className="mp-x" aria-label="Close" onClick={close}><CloseX size={16} /></button>
        </header>
        <div className="mp-body">
          {!firm && <p>This site has not yet read this firm’s profile. It is read again every week.</p>}
          {firm && (
            <section className="mp-plain">
              <h3>In plain English</h3>
              {summary({ name, firm, since, focus }).map((line) => <p key={line}>{line}</p>)}
            </section>
          )}
          {stats.length > 0 && (
            <ul className="lfb-stats">
              {stats.map((s) => <li key={s.icon}><Glyph d={ICONS[s.icon]} /><b>{s.value}</b><span>{s.label}</span></li>)}
            </ul>
          )}

          {firm && (
            <section>
              <h3>Who owns it</h3>
              {held.length > 0 ? (
                <ul className="lfb-owners">
                  {held.map((o) => (
                    <li key={o.name}>
                      <Who found={lobbyPerson(name, o.name)} name={o.name} />
                      <span className="lfb-who">
                        <b>{o.name}</b>
                        <span>{o.holds}</span>
                        {o.above && <span className="lfb-above">{o.above}</span>}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : <p>{noOwners(firm)}</p>}
              {company && (
                <p className="mp-small">
                  The company the firm gives as its own is {company.name}{facts[0] ? `, registered in ${facts[0].value}` : ""}.
                  {facts.find((f) => f.label === "Kind of company") ? ` ${facts.find((f) => f.label === "Kind of company").value}: ${facts.find((f) => f.label === "Kind of company").note[0].toLowerCase()}${facts.find((f) => f.label === "Kind of company").note.slice(1)}` : ""}
                  {company.status ? ` Its status is recorded as ${company.status.replace(/-/g, " ")}.` : ""}
                </p>
              )}
            </section>
          )}

          {runners.length > 0 && (
            <section>
              <h3>Who runs it</h3>
              <ul className="lfb-people">
                {runners.map(([person, role]) => (
                  <li key={`${person}-${role}`}>
                    <Who found={lobbyPerson(name, person)} name={person} />
                    <span className="lfb-who"><b>{person}</b>{role && <span>{role}</span>}</span>
                  </li>
                ))}
              </ul>
              {more > 0 && <p className="mp-small">And {more} more.</p>}
              {credits.length > 0 && (
                <p className="mp-small lfb-credit">
                  Pictures: {credits.map(([n, p], i) => <span key={n}>{i > 0 && "; "}<a href={p.page} target="_blank" rel="noreferrer">{n}<Away /></a>, {p.credit}</span>)}.
                </p>
              )}
            </section>
          )}

          {firm && (
            <section>
              <h3>What it does and how it works</h3>
              {focus && <p>{focus}.</p>}
              {business.length > 0 && <p>Line of business: {business.join("; ")}.</p>}
              <ul className="lfb-how">
                <li>A client pays it, and it speaks to ministers or permanent secretaries on that client’s behalf. That is what the register is for.</li>
                <li>Every three months it must name the clients it did this for, or say it had none.</li>
                <li>
                  {firm.code === true && <>It says it follows a code of conduct{firm.codeLink ? <>: <a href={firm.codeLink} target="_blank" rel="noreferrer">read the code<Away /></a></> : ""}.</>}
                  {firm.code === false && "The register records no promise from it to follow a code of conduct. It is not required to make one."}
                  {typeof firm.code !== "boolean" && "The register does not say whether it follows a code of conduct."}
                </li>
                <li>The register does not say what was asked for, which ministers were met or how much was paid.</li>
              </ul>
            </section>
          )}

          {firm?.quarter && (
            <section>
              <h3>Clients declared, {firm.quarter}</h3>
              {clients.length > 0
                ? <><p>{clientWord(clients.length)}.{place ? ` ${place}` : ""}</p><ul className="lfb-clients">{clients.map((c) => <li key={c}>{c}</li>)}</ul></>
                : <p>The register lists none.</p>}
            </section>
          )}

          {investigation && (
            <section className="lfb-case">
              <h3>The Registrar has looked into this firm</h3>
              <p className="mp-side">{investigation.period}</p>
              <p>{investigation.looked}</p>
              <p><b>Outcome:</b> {investigation.found}</p>
            </section>
          )}

          <p className="lfb-links">
            {firm?.website && <a href={firm.website} target="_blank" rel="noreferrer">Its own website<Away /></a>}
            {firm?.id && <a href={`https://orcl.my.site.com/CLR_Public_Profile?id=${firm.id}`} target="_blank" rel="noreferrer">Its entry on the register<Away /></a>}
            {company && <a href={`https://find-and-update.company-information.service.gov.uk/company/${firm.number}`} target="_blank" rel="noreferrer">Companies House record<Away /></a>}
          </p>
          {checkedOn && <p className="mp-small">Read on {formatDate(checkedOn)} from the Registrar’s public register and Companies House. Contains public sector information licensed under the Open Government Licence v3.0. Being on the register is not a sign of wrongdoing.</p>}
        </div>
      </div>
    </div>,
    document.body,
  );
}
