/** @jsxImportSource react */
import { useMemo, useRef, useState } from "react";
import { HeroBand } from "../shared";
import PageGuide from "../PageGuide";
import ShareButton from "../ShareButton";
import Loading from "../Loading";
import { LoadFailedNote } from "../LoadFailedNote";
import { Chapter, Why, Cards } from "../story/Kit";
import Unfold from "../Unfold";
import MinisterWall from "../story/MinisterWall";
import MinisterList from "../story/MinisterList";
import MinisterSections from "../story/MinisterSections";
import MinisterFace from "../story/MinisterFace";
import FamilyDeclared from "../story/FamilyDeclared";
import { KIND_ICONS } from "../story/MinisterKindIcons";
import { IconFamilyLinks, IconCoin, IconGroup } from "../icons";
import { useDataFile } from "../../lib/useDataFile";
import { useMpPages } from "../../lib/useMpPages";
import { ministersInterests } from "../../lib/dataFiles";
import { pageShareSpec } from "../../lib/shareSpecs";
import { countOf, kindCounts, jobsOf, searchMinisters, profileOf, standingOf, ringOf, KIND_COLOURS } from "../../lib/ministersView";
import { glide } from "../../lib/scrollBehavior";
import { dateLong } from "../../lib/upcoming";
import "../../ministers.css";

// The government's List of Ministers' Interests (data/ministersInterests.json, fetch-ministers-interests.js, read from GOV.UK each day). It is the one official record that says
// what a minister's spouse, partner or close family do, where the adviser judges it relevant. The page shows the list's own words and draws no conclusion from them.

// The rules stated on this page (what ministers, MPs and peers must declare) are hand-written, so the weekly content check asks for them to be read again after 60 days. The list of
// ministers' interests itself is read from GOV.UK every day and needs no date here.
const RULES = {
  checked: "14 December 2026",
  list: [
    { label: "House of Commons: the Code of Conduct and the Guide to the Rules", url: "https://publications.parliament.uk/pa/cm5803/cmcode/1083/report.html", note: "What an MP must register, including relatives they employ and relatives who work in lobbying." },
    { label: "Guide to the House of Lords Code of Conduct", url: "https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/house-of-lords-commissioner-for-standards-/code-of-conduct-for-the-house-of-lords/guide-to-the-code-of-conduct/", note: "What a peer must register, and when a spouse or partner comes into it." },
  ],
};

const TITLE = "Ministers' interests";
const SUBTITLE = "What each government minister has declared to the adviser on ministerial standards, including relevant interests of their spouse, partner or close family.";
const ACCENT = "#7C5CD6";

// The minister chosen on the wall, opened under it.
function Picked({ minister, mpIds, onClose }) {
  const profile = profileOf(minister, mpIds);
  return (
    <article className="mi-picked" aria-labelledby="mi-picked-name">
      <header>
        <MinisterFace key={minister.id} minister={minister} size={112} />
        <div>
          <h2 id="mi-picked-name">{minister.name}</h2>
          <p className="mi-standing" style={ringOf(minister)}><i aria-hidden="true" />{standingOf(minister)}</p>
          {jobsOf(minister).map((job) => <p key={job}>{job}</p>)}
          {profile && <p><a href={profile}>Open their profile</a></p>}
        </div>
        <button type="button" onClick={onClose}>Close</button>
      </header>
      <MinisterSections minister={minister} />
    </article>
  );
}

function Page({ data }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [department, setDepartment] = useState("");
  const [picked, setPicked] = useState(null);
  const [last, setLast] = useState(null); // kept while the panel folds away
  const panel = useRef(null);
  const listTop = useRef(null);
  const familyTop = useRef(null);
  const mpIds = useMpPages(true);
  const { ministers } = data;
  const list = useMemo(() => searchMinisters(ministers, q, filter, department), [ministers, q, filter, department]);
  const lit = useMemo(() => new Set(list.map((m) => m.id)), [list]);
  const kinds = useMemo(() => kindCounts(ministers), [ministers]);
  const counts = { ...countOf(ministers), byKind: Object.fromEntries(kinds.map((k) => [k.key, k.count])) };
  const chosen = ministers.find((m) => m.id === (picked ?? last)) ?? null;

  function pick(id) {
    setPicked(id);
    setLast(id);
    // The panel measures itself in the first frame or two of opening, and puts the scroll back where it was as it does, so the page is moved just after that.
    setTimeout(() => {
      const top = panel.current?.getBoundingClientRect().top;
      if (top != null && (top < 80 || top > window.innerHeight * 0.55)) window.scrollBy({ top: top - 90, behavior: glide() });
    }, 90);
  }
  function chooseKind(key) {
    setFilter(filter === key ? "all" : key);
    listTop.current?.scrollIntoView({ behavior: glide(), block: "start" });
  }

  return (
    <>
      <HeroBand accent={ACCENT} crumbs={[<span key="m">Money</span>]} wide maxWidth={1040}>
        <h1 className="page-hero-title">{TITLE}</h1>
        <p className="page-hero-sub">{SUBTITLE}</p>
        <MinisterWall ministers={ministers} lit={lit} picked={picked} onPick={pick} onFamily={() => familyTop.current?.scrollIntoView({ behavior: glide(), block: "start" })} onShowAll={() => { setFilter("all"); setQ(""); setDepartment(""); }} />
        <div className="mw-foot">
          <span>{data.edition} list, read from GOV.UK</span>
          <ShareButton
            filename="ministers-interests"
            getSpec={() => pageShareSpec({ kicker: "Money", title: TITLE, subtitle: SUBTITLE, accent: ACCENT, link: window.location.href })}
            style={{ color: "#fff", background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.4)", borderRadius: 8, minHeight: 40, padding: "0 16px" }}
          />
        </div>
      </HeroBand>
      <div ref={panel}>
        <Unfold open={picked != null}>{chosen && <Picked minister={chosen} mpIds={mpIds} onClose={() => setPicked(null)} />}</Unfold>
      </div>
      <PageGuide viewKey="ministersInterests" />

      <Chapter n={1} title="Where the interests are" colour={ACCENT} lede="How many ministers list each kind of thing. Choose one to see who they are.">
        <ul className="mk">
          {kinds.filter((k) => k.count > 0).sort((a, b) => b.count - a.count).map((k, i) => {
            const Icon = KIND_ICONS[k.key];
            return (
              <li key={k.key} style={{ "--k": KIND_COLOURS[k.key], "--i": i }}>
                <button type="button" aria-pressed={filter === k.key} onClick={() => chooseKind(k.key)}>
                  <span className="mk-icon" aria-hidden="true"><Icon size={20} /></span>
                  <span className="mk-title">{k.title}</span>
                  <span className="mk-count"><b>{k.count}</b> of {counts.ministers}</span>
                  <span className="mk-bar" aria-hidden="true"><i style={{ width: `${(k.count / counts.ministers) * 100}%` }} /></span>
                </button>
              </li>
            );
          })}
        </ul>
      </Chapter>

      <div ref={listTop} className="mi-anchor">
        <Chapter n={2} title="Search every minister" colour="#6B5B95" lede={`${counts.ministers} ministers are on the ${data.edition} list. Search for a name, a company or any word.`}>
          <MinisterList ministers={ministers} list={list} mpIds={mpIds} q={q} setQ={setQ} filter={filter} setFilter={setFilter} department={department} setDepartment={setDepartment} />
        </Chapter>
      </div>

      <Chapter n={3} title="What ministers must declare" colour="#B7791F" lede="Ministers tell the government anything that might be thought to clash with their job. The Independent Adviser on Ministerial Standards decides what is relevant enough to publish.">
        <Cards
          items={[
            { title: "Their own interests", text: "Money, property, investments, directorships and public appointments that could bear on their work as a minister.", colour: "#B7791F", icon: IconCoin },
            { title: "Roles and memberships", text: "Charities, organisations, trade unions, constituency bodies and earlier jobs.", colour: "#2C7DA0", icon: IconGroup },
            { title: "Family", text: "Relevant interests of a spouse, partner or close family member, such as who employs them or a company they own.", colour: "#6B5B95", icon: IconFamilyLinks },
          ]}
        />
        <p className="st-note">This is not everything a minister or their family owns. Only what the adviser judges relevant is published, and no amounts are given. MPs also declare money and gifts in the Commons register, which is shown on each MP&apos;s page.</p>
        <Why icon={IconFamilyLinks} colour={ACCENT}>A minister makes decisions that can help or harm a business. Knowing what they and their family have an interest in lets anyone check whether those decisions touch it.</Why>
      </Chapter>

      <div ref={familyTop} className="mi-anchor">
        <Chapter n={4} title="What about other MPs' and peers' families?" colour="#2C7DA0" lede="Ministers are asked to say the most about their families. MPs and peers are asked for much less. Here is what each must declare, and every current entry for MPs.">
          <FamilyDeclared />
        </Chapter>
      </div>

      <Chapter n={5} title="Where this meets the rest of the site" colour="#9C6B30" lede="The same people appear elsewhere, with other records.">
        <div className="st-prose"><p>See <a href="#/cabinet">the Cabinet</a> for who holds which job, <a href="#/ministerialMeetings">ministers&apos; meetings</a> for who gets their time, <a href="#/shareholdings">shares and investments</a> for both Houses, and <a href="#/revolvingDoor">later jobs</a> for where ministers go next.</p></div>
      </Chapter>

      <Chapter n={6} title="Where this comes from" colour="#5B6784">
        <ul className="st-sources">
          <li>
            <a href={data.url} target="_blank" rel="noreferrer">{`List of Ministers' Interests, ${data.edition}`}</a>
            <span>Published by the Cabinet Office and last updated {dateLong(data.updated)}. The site reads it each day, so a new edition appears here without anyone editing the page.</span>
          </li>
          {RULES.list.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
              <span>{s.note} Checked {RULES.checked}.</span>
            </li>
          ))}
        </ul>
      </Chapter>
    </>
  );
}

export default function MinistersInterests() {
  const { data, failed } = useDataFile(ministersInterests);
  return (
    <div className="st" data-look="ledger">
      {data ? <Page data={data} /> : (
        <>
          <HeroBand accent={ACCENT} crumbs={[<span key="m">Money</span>]}>
            <h1 className="page-hero-title">{TITLE}</h1>
            <p className="page-hero-sub">{SUBTITLE}</p>
          </HeroBand>
          {failed ? <LoadFailedNote item="the list of ministers' interests" /> : <Loading />}
        </>
      )}
    </div>
  );
}
