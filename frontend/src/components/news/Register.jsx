/** @jsxImportSource react */
// "What the company register says": the publisher of an outlet and each company above it, read from Companies House. The same for every outlet with a company on the register.
import { useState } from "react";
import { useDossier } from "./useDossier";
import { PUBLISHERS } from "../../data/outletCompanies";
import { chainFrom } from "../../lib/companyChain";
import { Out } from "./bits";
import "./register.css";

const page = (number) => `https://find-and-update.company-information.service.gov.uk/company/${number}/persons-with-significant-control`;
const long = (date) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function Company({ company, first }) {
  return (
    <li data-joined={company.joined ? "1" : undefined}>
      <p className="rg-name">
        <Out href={page(company.number)}>{company.name}</Out>
        {first && <span>Publishes it</span>}
      </p>
      {company.controllers.length === 0 ? <p className="rg-none">No one is recorded as having significant control of it.</p> : (
        <>
        <p className="rg-by">Held by</p>
        <ul>
          {company.controllers.map((c) => (
            <li key={c.name} data-company={c.company ? "1" : undefined}><b>{c.name}</b><span>{c.how}</span></li>
          ))}
        </ul>
        </>
      )}
    </li>
  );
}

export default function Register({ outlet, title = "What the company register says" }) {
  const register = useDossier("register");
  const [all, setAll] = useState(false);
  const chain = register && PUBLISHERS[outlet] ? chainFrom(register.companies, PUBLISHERS[outlet]) : [];
  if (chain.length === 0) return null;
  // a long ladder shows where it starts and where it ends until asked for the rest
  const folded = !all && chain.length > 3;
  return (
    <section className="rg" aria-label={title}>
      <h5>{title}</h5>
      <ol>
        <Company company={chain[0]} first />
        {folded ? (
          <li className="rg-more"><button type="button" onClick={() => setAll(true)}>Show the {chain.length - 2} companies in between</button></li>
        ) : chain.slice(1, -1).map((c) => <Company key={c.number} company={c} />)}
        {chain.length > 1 && <Company company={chain[chain.length - 1]} />}
      </ol>
      <p className="rg-foot">A UK company must name those with more than a quarter of its shares or votes, or other real control. This is not every owner: smaller ones, and some based abroad, need not appear. From Companies House, read {long(register.checkedOn)}.</p>
    </section>
  );
}
