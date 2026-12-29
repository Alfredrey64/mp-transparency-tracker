import { lazy, Suspense, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { PageHeader } from "./shared";
import { GlossaryTerm } from "./GlossaryTerm";
import { IconThinkTank, IconSearch, IconBroadcast, IconQuestion, IconRegister } from "./icons";
import { Why, Chapter, Pull, Cards, Visual } from "./story/Kit";
import TankSight from "./story/TankSight";
import { Masked, Ladder } from "./story/ThinkArt";
import { caseId } from "../lib/caseId";
import { useGo } from "./story/useGo";
import "../thinktankcards.css";
import { TankLogo } from "./TankLogo";
import { TANK_PROFILES } from "../data/thinkTankProfiles";
import { useDataFile } from "../lib/useDataFile";
import { thinkTankCharities } from "../lib/dataFiles";
import { charityLine } from "../lib/charityView";
import { RATINGS, RATINGS_DATED, RATINGS_URL, GRADE_MEANS, RATED, gradeOf } from "../data/thinkTankRatings";

const TankDialog = lazy(() => import("./TankDialog"));

const GRADE_COLOR = {
  A: "#3F7D5C",
  B: "#4C7A6B",
  C: "#9C6B30",
  D: "#B5533C",
  E: "#9C3B3B",
};

// Seven prominent think tanks looked at more closely. This site chose them; every rated think tank is listed further down.
// `listed` is the name in the Who Funds You? table, which is where each grade comes from, so a card cannot disagree with it.
const CASES = [
  {
    name: "Institute of Economic Affairs",
    listed: "Institute of Economic Affairs",
    lean: "Usually described as free-market",
    detail: "Registered as an educational charity, which does not have to name its donors. Greenpeace's Unearthed reported that BP funded it every year from 1967 to 2018, and it has also had money from British American Tobacco. DeSmog reported that a charitable trust set up by Nigel Vinson gave it about £3.7 million in 2023.",
  },
  {
    name: "Adam Smith Institute",
    listed: "Adam Smith Institute",
    lean: "Usually described as free-market",
    detail: "Rated at the bottom of the scale: Who Funds You? found no information, or next to none, about who pays for its work.",
  },
  {
    name: "TaxPayers' Alliance",
    listed: "TaxPayers’ Alliance",
    lean: "Usually described as free-market",
    detail: "The accounts it filed at Companies House for 2020 to 2024 were abridged ones, which show little about its income. The Guardian reported that its American fundraising arm passed it at least $286,000 from unnamed donors between 2013 and 2016.",
  },
  {
    name: "Centre for Policy Studies",
    listed: "Centre for Policy Studies",
    lean: "Usually described as free-market",
    detail: "Who Funds You? moved it down from D to E in October 2026.",
  },
  {
    name: "Institute for Public Policy Research (IPPR)",
    listed: "Institute for Public Policy Research",
    lean: "Usually described as progressive",
    detail: "Publishes a breakdown of its funders and states it never accepts money from political parties.",
  },
  {
    name: "Resolution Foundation",
    listed: "Resolution Foundation",
    lean: "Describes itself as non-partisan",
    detail: "Publishes its funders. Its work centres on households on low and middle incomes.",
  },
  {
    name: "Institute for Fiscal Studies (IFS)",
    listed: "Institute for Fiscal Studies",
    lean: "Describes itself as independent",
    detail: "Widely cited for its analysis of tax and public spending. States it never accepts funding contingent on a research project reaching a particular conclusion.",
  },
];

const THINK_TANKS = CASES.map((t) => ({ ...t, grade: gradeOf(t.listed) }));

const SHORT = {"Institute of Economic Affairs": "IEA", "Adam Smith Institute": "Adam Smith Institute", "TaxPayers' Alliance": "TaxPayers' Alliance", "Centre for Policy Studies": "Centre for Policy Studies", "Institute for Public Policy Research (IPPR)": "IPPR", "Resolution Foundation": "Resolution Foundation", "Institute for Fiscal Studies (IFS)": "IFS"};

const GRADE_AT = { A: 10, B: 30, C: 50, D: 70, E: 90 };
const GRADE_WORD = { A: "open about its funders", B: "mostly open", C: "partly open", D: "mostly closed", E: "undisclosed" };

// One think tank's evaluation. It arrives when it scrolls into view: the grade badge turns in, a gauge on the same open-to-undisclosed scale as the picture above slides its
// marker to the grade, and the finding follows. The words are exactly as they were; this only changes how they arrive.
function TankCard({ t, i, charity, onOpen }) {
  const [ref, go] = useGo(0.2);
  return (
    <li ref={ref} id={caseId(t.name)} className="st-case tt-card" data-go={go} data-grade={t.grade} style={{ "--tc": GRADE_COLOR[t.grade], "--i": i % 3, "--pos": `${GRADE_AT[t.grade]}%` }}>
      <div className="tt-card-in">
        <header>
          <TankLogo name={t.listed} size={52} />
          <div><h3>{t.name}</h3><p>{t.lean}</p></div>
          <span className="tt-badge" aria-hidden="true"><b>{t.grade}</b></span>
        </header>
        <div className="tt-gauge" role="img" aria-label={`Transparency grade ${t.grade}, ${GRADE_WORD[t.grade]}, on a scale from A, open, to E, undisclosed`}>
          <div className="tt-gauge-track"><i className="tt-gauge-fill" /><i className="tt-gauge-mark" /></div>
          <div className="tt-gauge-ends" aria-hidden="true"><span>Open</span><span>Undisclosed</span></div>
        </div>
        <section><h4><IconSearch size={15} />What was found</h4><p>{t.detail}</p></section>
        {charity && (
          <section>
            <h4><IconRegister size={15} />On the Charity Commission register</h4>
            <p>
              Registered charity <a href={charity.url} target="_blank" rel="noreferrer">{charity.number}<span className="sr-only"> (opens in a new tab)</span></a>. {charityLine(charity)} These are the figures the charity itself filed. The register does not say who gave the money.
            </p>
          </section>
        )}
        <button type="button" className="tt-open" aria-haspopup="dialog" onClick={(e) => onOpen(t.listed, e.currentTarget)}>What it does and who runs it<span className="sr-only">: {t.name}</span></button>
      </div>
    </li>
  );
}

export default function ThinkTankFunding() {
  const charities = useDataFile(thinkTankCharities).data?.charities;
  const [open, setOpen] = useState(null);
  const openerRef = useRef(null);
  const show = (name, el) => { openerRef.current = el; setOpen(name); };
  const opened = THINK_TANKS.find((t) => t.listed === open);
  const ladder = THINK_TANKS.map((t) => ({ ...t, short: SHORT[t.name] ?? t.name }));
  return (
    <div className="st" style={{ paddingTop: "clamp(20px, 5vw, 40px)" }}>
      <PageHeader
        icon={IconThinkTank}
        kicker="Transparency Gaps"
        title="Who funds the think tanks you hear from?"
        subtitle={
          <>
            <GlossaryTerm term="Think Tank">Think tank</GlossaryTerm> staff appear on the news as independent experts every day, but UK law puts no obligation on any
            of them to say who pays for their research. This page shows what an independent transparency project has actually found when it asked, across the
            political spectrum.
          </>
        }
        maxWidth={900}
      />

      <TankSight dated={RATINGS_DATED} onOpen={show} profiled={(name) => Boolean(TANK_PROFILES[name])} />

      <Why icon={IconThinkTank} colour="#9C6B30">
        The "expert" quoted on the news tonight could be paid, indirectly, by exactly the industry their comments defend, and under UK law, neither they nor the
        broadcaster interviewing them has to tell you that.
      </Why>

      <Chapter n={1} title="What a think tank is" colour="#5A7FA6" lede="An organisation that researches policy questions and publishes reports and recommendations aimed at influencing government and public debate.">
        <Visual><Masked /></Visual>
        <div className="st-split" data-flip="0">
          <div className="st-prose" style={{ "--tc": "#5A7FA6" }}>
            <p>
              Think tanks research questions such as the economy, health, immigration or climate. Some set out to answer a question. Others set out to argue a case.
              Who funds one is among the few clues to which you are looking at, and it is worth asking of every think tank, whatever its politics.
            </p>
          </div>
          <div className="st-prose" style={{ "--tc": "#5A7FA6" }}>
            <p>
              They're not fringe voices. Think tank staff are quoted in newspapers, interviewed on the radio, and invited to brief select committees and ministers on a
              near-daily basis, almost always introduced by their job title alone, with no mention of who pays their salary.
            </p>
          </div>
        </div>
      </Chapter>

      <Chapter n={2} title="Why there's no legal requirement to say" colour="#9C3B3B" lede="A political party has to name a donor who gives more than a few hundred pounds. A think tank has no equivalent duty at all.">
        <Pull colour="#9C3B3B">
          Most register as <strong>educational charities</strong>. Charity law is built around a different question, making sure a charity's money is spent on its stated
          charitable purpose, and was never designed to answer "who is trying to influence government policy through this organisation?" the way election law is.
          Several UK think tanks have used that mismatch to keep every donor's identity confidential, entirely lawfully.
        </Pull>
      </Chapter>

      <Chapter n={3} title="Who Funds You?: an independent scorecard, not ours" colour="#3F7D5C" lede="Rather than judge any organisation's transparency ourselves, every grade here is taken directly from an independent project.">
        <div className="st-prose" style={{ "--tc": "#3F7D5C" }}>
          <p>
            <a href="https://whofundsyou.org/" target="_blank" rel="noreferrer" style={{ fontWeight: 700 }}>Who Funds You?</a> rates how openly UK think tanks name their
            funders, from A (open) to E (undisclosed). From 2019 to 2024 it assessed as many as it could. It now concentrates on the most influential and on those
            that have changed, so some ratings are older than others.
          </p>
          <p>
            A poor grade is not proof that a specific claim from that organisation is wrong, but it does mean their independence can't be checked the way a party
            donation or an MP's outside earnings can be, everywhere else on this site.
          </p>
        </div>
      </Chapter>

      <Chapter n={4} title="Seven you may have heard from" colour="#E8741A" lede="Seven prominent think tanks, looked at more closely. This site picked them, so they are not a picture of the whole field: how well they score says nothing about their side of politics. Every rated think tank is listed next.">
        <Visual><Ladder tanks={ladder} /></Visual>
        <ul className="st-case-grid">
          {THINK_TANKS.map((t, i) => <TankCard key={t.name} t={t} i={i} charity={charities?.[t.name]} onOpen={show} />)}
        </ul>
      </Chapter>

      <Chapter n={5} title="Every rating" colour="#5A7FA6" lede={`All ${RATED} think tanks on the Who Funds You? table as of ${RATINGS_DATED}, with nothing left out. Groups of many political views appear at more than one grade.`}>
        <ul className="tt-all">
          {Object.entries(RATINGS).map(([grade, names]) => (
            <li key={grade} style={{ "--tc": GRADE_COLOR[grade] }}>
              <div className="tt-all-grade"><h3><b>{grade}</b><span className="sr-only">: {GRADE_WORD[grade]}</span></h3><small>{names.length} {names.length === 1 ? "think tank" : "think tanks"}</small></div>
              <div className="tt-all-body">
                <p>{GRADE_MEANS[grade]}.</p>
                <ul>
                  {names.map((name) => (
                    <li key={name}>
                      {TANK_PROFILES[name]
                        ? <button type="button" aria-haspopup="dialog" onClick={(e) => show(name, e.currentTarget)}><TankLogo name={name} size={28} />{name}<i aria-hidden="true">›</i></button>
                        : <span><TankLogo name={name} size={28} />{name}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
        <p className="tt-all-source">
          Source: <a href={RATINGS_URL} target="_blank" rel="noreferrer">Who Funds You? ratings<span className="sr-only"> (opens in a new tab)</span></a>. A rating describes openness about money, not the quality of anyone's research.
        </p>
      </Chapter>

      <Chapter n={6} title="Why this matters for what you see on the news" colour="#9C6B30" lede="A think tank fellow introduced on air as an 'independent' or 'leading' analyst is giving their institution's view a platform without the audience necessarily knowing who funds it.">
        <Cards items={[
          { icon: IconBroadcast, colour: "#5A7FA6", title: "The same gap as on air", text: "It sits right alongside the questions raised on the Media Literacy page about who's regulated to be impartial and who isn't." },
          { icon: IconQuestion, colour: "#9C6B30", title: "A grade is a prompt, not a verdict", text: "Knowing an organisation's transparency grade doesn't tell you whether a specific argument is right or wrong." },
          { icon: IconSearch, colour: "#3F7D5C", title: "Ask who benefits", text: "It is a reasonable prompt to ask who benefits before taking \"independent\" at face value." },
        ]} />
      </Chapter>
      {opened && createPortal(
        <Suspense fallback={null}>
          <TankDialog tank={opened.listed} grade={opened.grade} gradeMeans={GRADE_MEANS[opened.grade]} colour={GRADE_COLOR[opened.grade]} finding={opened.detail} charity={charities?.[opened.name]} returnFocusRef={openerRef} onClose={() => setOpen(null)} />
        </Suspense>,
        document.body,
      )}
    </div>
  );
}
