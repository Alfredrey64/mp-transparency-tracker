import { useState, useEffect, useMemo, useRef, useLayoutEffect, useCallback, memo } from "react";
import PageLead from "./PageLead";
import { shortMoney } from "../lib/shortMoney";
import WhatThisMeans from "./WhatThisMeans";
import { partyConcentrationMeaning } from "../lib/moneyMeaning";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable, TEXT_WIDTH } from "../theme";
import { getDonorSector, sectorColor, donorSectorMetadata, industryOf } from "../lib/donorSectors";
import { getDonorProfile, publicFundDescription } from "../lib/donorProfiles";
import { donorBio } from "../lib/donorAbout";
import records from "../data/companyRecords.json";
import codes from "../data/sicCodes.json";
import { donorKey, bestSpelling } from "../lib/donorIdentity";
import { fetchAllRows } from "../lib/supabasePagination";
import { listedDonations } from "../lib/registerRows";
import { isPublicMoney, latestTwelveMonths } from "../lib/moneyKinds";
import { formatDate } from "../lib/format";
import { LoadFailedNote } from "./LoadFailedNote";
import { PageHeader } from "./shared";
import { IconPartyFinance } from "./icons";
import Loading from "./Loading";
import { useProgressiveRows } from "../lib/useProgressiveRows";
import { bannerColours } from "../lib/partyBrand";
import LeaderFace from "./LeaderFace";
import { slideHeight } from "../lib/slideHeight";
import { flushSync } from "react-dom";
import { canonicalParty } from "../lib/donorParty";
import { addFact, dateSpan, typeSummary, ecRecordUrl, companiesHouseUrl } from "../lib/donorFacts";
import { registerLeader } from "../lib/registerLeader";
import "../partyfinances.css";
import "../boards.css";
import { byDonorType, typeOfStatus, DONOR_TYPES } from "../lib/donorTypes";
import PartyFlow from "./PartyFlow";
import DonorFace from "./DonorFace";
import { useAbout } from "./useAbout";

// The Electoral Commission's own party names don't always match the short
// forms used elsewhere on this site (party_colour on politicians comes from
// a different API entirely) — so this maps the party-name strings that
// actually appear in the donations register to a recognisable brand colour,
// the same regex-matching approach Timeline.jsx uses for historic parties.
function ecPartyColor(name) {
  if (/labour/i.test(name)) return "#C8102E";
  if (/conservative/i.test(name)) return "#0087DC";
  if (/scottish national|\bsnp\b/i.test(name)) return "#C9A227";
  if (/liberal democrat/i.test(name)) return "#FAA61A";
  if (/green/i.test(name)) return "#6AB023";
  if (/reform uk/i.test(name)) return "#12B6CF";
  if (/plaid cymru/i.test(name)) return "#3F8428";
  if (/democratic unionist|\bdup\b/i.test(name)) return "#D46A4C";
  if (/sinn f[eé]in/i.test(name)) return "#326760";
  if (/ulster unionist|\buup\b/i.test(name)) return "#68A0DC";
  if (/social democratic.*labour|\bsdlp\b/i.test(name)) return "#4C9A4C";
  if (/^alliance/i.test(name)) return "#F6CB2F";
  if (/traditional unionist|\btuv\b/i.test(name)) return "#4A3A8A";
  return COLORS.inkSoft;
}

// A fixed hex, not COLORS.inkSoft — that resolves through a CSS var, which
// breaks the `${color}1a` alpha-suffix trick used for the status pill's
// background below.
const NEUTRAL_TAG_COLOR = "#8A94A3";

// What the register itself records for one donor in one party's box: the gifts, their dates, the largest, how they were made, who else the donor gave to, and links to check the
// record. All of it is worked out from the donation rows, so it is there for every donor and follows the data.
function DonorFacts({ d }) {
  const f = d.facts;
  if (!f) return null;
  const span = dateSpan(f);
  const record = ecRecordUrl(f.ref);
  const company = d.status === "Individual" ? null : companiesHouseUrl(f.company);
  const also = d.others.slice(0, 4);
  return (
    <div className="pf-d-more">
      <dl className="pf-d-facts">
        <div><dt>Donations</dt><dd>{f.count}</dd></div>
        {span && <div><dt>Accepted</dt><dd>{span}</dd></div>}
        {f.count > 1 && f.biggest > 0 && <div><dt>Largest</dt><dd>£{Math.round(f.biggest).toLocaleString()}</dd></div>}
        <div><dt>Made as</dt><dd>{typeSummary(f.types)}</dd></div>
      </dl>
      {also.length > 0 && (
        <p className="pf-d-also">
          Also gave to {also.map(([party, total], i) => <span key={party}>{i > 0 ? (i === also.length - 1 ? " and " : ", ") : ""}<b>{party}</b> (£{Math.round(total).toLocaleString()})</span>)}
          {d.others.length > also.length ? ` and ${d.others.length - also.length} more` : ""}.
        </p>
      )}
      {(record || company) && (
        <p className="pf-d-links">
          {record && <a href={record} target="_blank" rel="noreferrer">{f.count > 1 ? "Largest donation in the Electoral Commission register" : "Donation in the Electoral Commission register"} ↗</a>}
          {company && <a href={company} target="_blank" rel="noreferrer">Company {f.company} at Companies House ↗</a>}
        </p>
      )}
    </div>
  );
}

// One box for each party, all laid out alike: its place in the ranking and its leader on a block of the party's colour, then the money it received against the largest
// party's and, when opened, its largest donors. The whole banner is the button; the portrait is decoration.
// What the pop-up says for one donor to one party: the register's own facts, and the links to check them.
function aboutDonor(d, party) {
  const f = d.facts;
  const span = f && dateSpan(f);
  const record = f && ecRecordUrl(f.ref);
  const company = d.status === "Individual" ? null : companiesHouseUrl(f?.company);
  return {
    name: d.name,
    kind: "donor",
    status: d.status,
    number: f?.company,
    face: true,
    register: [
      [`Given to ${party}`, `£${Math.round(d.total).toLocaleString()} in the latest 12 months`],
      ...(f ? [["Donations", String(f.count)]] : []),
      ...(span ? [["Accepted", span]] : []),
      ...(f ? [["Made as", typeSummary(f.types)]] : []),
      ["Registered as", d.status],
      ...(d.others.length ? [["Also gave to", d.others.map(([other, total]) => `${other} (£${Math.round(total).toLocaleString()})`).join(", ")]] : []),
    ],
    more: [
      ...(record ? [{ text: "The donation in the Electoral Commission register", href: record }] : []),
      ...(company ? [{ text: "Its record at Companies House", href: company }] : []),
      { text: "Trace everything this donor has declared", href: `#/followTheMoney/${encodeURIComponent(d.name)}` },
    ],
  };
}

// Who took each leader's portrait, for the parties listed here. Each name links to the picture's own page, where its licence is set out.
function PhotoCredits({ parties }) {
  const rows = parties.flatMap(({ name }) => {
    const who = registerLeader(name);
    const file = /\/wikipedia\/commons\/thumb\/\w\/\w\w\/([^/?]+)\//.exec(who?.photo ?? "")?.[1];
    return file ? [{ name: who.name, credit: who.credit ?? "Wikimedia Commons", href: `https://commons.wikimedia.org/wiki/File:${file}` }] : [];
  });
  if (!rows.length) return null;
  return (
    <details className="pf-credits">
      <summary>Photo credits</summary>
      <p>Portraits of sitting MPs and peers are from UK Parliament. The others are from Wikimedia Commons, cropped to fit:</p>
      <ul>{rows.map((r) => <li key={r.href}>{r.name}: <a href={r.href} target="_blank" rel="noreferrer">{r.credit} ↗</a></li>)}</ul>
    </details>
  );
}

// Where one party's money came from, by the kind of donor the register records: a full-width bar with its parts named, so two parties can be told apart at a glance.
function Makeup({ donors, total }) {
  const sums = {};
  for (const d of donors) { const type = typeOfStatus(d.status) ?? "other"; sums[type] = (sums[type] ?? 0) + d.total; }
  const parts = Object.keys(DONOR_TYPES).filter((type) => sums[type] > 0).map((type) => ({ type, share: sums[type] / Math.max(1, total) })).sort((a, b) => b.share - a.share);
  if (!parts.length) return null;
  return (
    <span className="pf-mix">
      <span className="pf-mix-bar" aria-hidden="true">{parts.map((x) => <i key={x.type} data-type={x.type} style={{ flexGrow: x.share }} />)}</span>
      <span className="pf-mix-key">
        {parts.map((x) => <span key={x.type} data-type={x.type}><i aria-hidden="true" />{DONOR_TYPES[x.type]} <b>{x.share < 0.005 ? "under 1%" : `${Math.round(x.share * 100)}%`}</b></span>)}
      </span>
    </span>
  );
}

const PartyCard = memo(function PartyCard({ p, i, to, share, isOpen, quick, onToggle }) {
  const [openAbout, aboutDialog] = useAbout();
  const leader = registerLeader(p.name);
  const own = /^#[0-9a-f]{6}$/i.test(p.color) && p.color !== "#8A94A3" ? p.color : undefined;
  const canon = canonicalParty(p.name);
  const brand = own ?? (canon ? p.color : "#5B6577");
  const b = bannerColours(brand);
  const panelId = `pf-${i}`;
  const card = useRef(null);
  // The list is in the page while the card is open and while it is closing. It is also drawn ahead, hidden, once the pointer or the keyboard reaches the card, so the press
  // itself has nothing left to build.
  const [closing, setClosing] = useState(false);
  const [ready, setReady] = useState(false);
  const [was, setWas] = useState(isOpen);
  if (was !== isOpen) {
    setWas(isOpen);
    setClosing(was && !quick);
  }
  const inPage = isOpen || closing;
  // A party with hundreds of donors draws the first few as the card opens and the rest once it has finished opening (see useProgressiveRows).
  const [settled, setSettled] = useState(false);
  const [shown, resetShown] = useProgressiveRows(p.donors.length, { first: 4, step: 30, ready: isOpen && settled });

  useLayoutEffect(() => {
    const el = card.current;
    const list = el.querySelector(`#${panelId}`);
    if (!list) return undefined;
    const shut = () => { setSettled(false); resetShown(); };
    if (!isOpen && !closing) return undefined;
    list.hidden = false;
    const full = el.offsetHeight;
    const closed = full - list.offsetHeight;
    const slide = isOpen ? slideHeight(el, closed, full, { radius: 20 }) : slideHeight(el, full, closed, { radius: 20 });
    let live = true;
    slide.finished.then(() => {
      if (!live) return;
      if (!isOpen) list.hidden = true; // out of the layout in the same task as the glide is let go
      slide.release();
      if (isOpen) setSettled(true);
      else { setClosing(false); shut(); }
    });
    return () => { live = false; slide.release(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only opening and closing start a slide
  }, [isOpen, closing]);

  // drawn again only when more of them are wanted, not each time the card opens or shuts
  const donorList = useMemo(() => p.donors.length > 0 && (
    <ol className="pf-donors">
          {p.donors.slice(0, shown).map((d, idx) => {
            const tag = getDonorSector(d.name);
            const profile = getDonorProfile(d.name);
            const description = profile?.description ?? (d.status === "Public Fund" ? publicFundDescription(d.name) : null);
            const bio = description ? null : donorBio({ donor: d, party: "this party", rank: idx + 1, to, records, codes, number: d.facts?.company ?? tag?.companyNumber });
            const badgeColor = d.status === "Public Fund" ? COLORS.accent : tag ? sectorColor(tag.sector) : NEUTRAL_TAG_COLOR;
            const share = p.total > 0 ? (d.total / p.total) * 100 : 0;
            return (
              <li key={d.name} className="pf-donor">
                <div className="pf-d-head">
                  <DonorFace name={d.name} status={d.status} size={52} rank={idx + 1} />
                  <div className="pf-d-top">
                    <span className="pf-d-who">
                      <button type="button" className="pf-d-name" aria-haspopup="dialog" onClick={(e) => openAbout(aboutDonor(d, p.name), e.currentTarget)}>{d.name}</button>
                      <span className="pf-d-tag" style={{ color: readable(badgeColor), background: `${badgeColor}1a` }}>{d.status}</span>
                    </span>
                    <span className="pf-d-amt"><b>£{Math.round(d.total).toLocaleString()}</b><small>{share < 1 ? "under 1%" : `${Math.round(share)}%`} of the party's total</small></span>
                  </div>
                </div>
                <div className="pf-d-body">
                  <i className="pf-d-bar" aria-hidden="true"><u style={{ width: `${Math.max(1.5, Math.min(100, share))}%` }} /></i>
                  {description && (
                    <p className="pf-d-desc">
                      {description}
                      {profile?.sourceUrl && <a className="pf-d-src" href={profile.sourceUrl} target="_blank" rel="noreferrer">Source ↗</a>}
                    </p>
                  )}
                  {bio && <p className="pf-d-desc">{bio.text} <small className="pf-d-from">{bio.from}</small></p>}
                  <DonorFacts d={d} />
                  <button type="button" className="pf-d-who-btn" aria-haspopup="dialog" onClick={(e) => openAbout(aboutDonor(d, p.name), e.currentTarget)}>{d.status === "Individual" ? "About this donor" : "Who they are and what they do"}</button>
                </div>
              </li>
            );
          })}
        </ol>
  ), [p, shown, to, openAbout]);
  const warm = () => setReady(true);
  return (
    <article ref={card} className="pf-card" data-open={isOpen ? "1" : "0"} style={{ "--c": brand, "--b1": b.from, "--b2": b.to, "--on": b.on }}>
      <header className="pf-banner">
        <span className="pf-block" aria-hidden="true">
          <span className="pf-rank">{i + 1}</span>
          <LeaderFace leader={leader} size={72} colour="#fff" />
        </span>
        <h3 className="pfin-head">
          <button type="button" className="pf-hit" aria-expanded={isOpen} aria-controls={panelId} onClick={(e) => onToggle(p.name, e.currentTarget)} onPointerEnter={warm} onPointerDown={warm} onFocus={warm}>
            <span className="pf-title">
              <span className="pf-name">{p.name}</span>
              <span className="pf-facts">
                {leader && <span className="pf-fact pf-led"><small>{leader.role}</small> <b>{leader.name}</b></span>}
                <span className="pf-fact pf-meta"><small>{p.donors.length === 1 ? "Donor" : "Donors"}</small> <b>{p.donors.length}</b></span>
              </span>
              <Makeup donors={p.donors} total={p.total} />
            </span>
            <span className="pf-total">
              <span className="pf-sum"><b>{shortMoney(p.total)}</b><em>£{Math.round(p.total).toLocaleString()}</em><small>{share < 0.005 ? "under 1%" : `${Math.round(share * 100)}%`} of all donations</small></span>
              <i className="pf-chev" aria-hidden="true" />
            </span>
          </button>
        </h3>
      </header>
      {(inPage || ready) && (
          <div id={panelId} hidden={!inPage} inert={!isOpen}>
            {donorList}
            {p.publicMoney.length > 0 && (
              <p className="pf-public">
                <b>Public money, not counted above:</b> {p.publicMoney.map((x) => `£${Math.round(x.total).toLocaleString()} from ${x.name}`).join(", ")}. This is paid to parties out of public funds to support their work, so it is not a donation.
              </p>
            )}
          </div>
      )}
      {aboutDialog}
    </article>
  );
});

// One row per name: the amount, its share where a share means something, and a bar against the biggest. The three boxes on this page all use it.
function BarList({ rows, max }) {
  return (
    <ul className="pf-types">
      {rows.map((r, i) => (
        <li key={r.key}>
          <span className="pf-types-name">{r.label}</span>
          <span className="pf-types-sum">
            <strong>£{Math.round(r.total).toLocaleString()}</strong>
            {r.share !== undefined && <small>{r.share < 0.005 ? "under 1%" : `${Math.round(r.share * 100)}%`}</small>}
          </span>
          <span className="pf-types-track" aria-hidden="true">
            <motion.span
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.max(0.5, (r.total / Math.max(1, max)) * 100)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: Math.min(i, 12) * 0.03, ease: "easeOut" }}
              style={{ background: r.colour }}
            />
          </span>
        </li>
      ))}
    </ul>
  );
}

// Everything above the list of parties. It is kept apart so that opening a party does not draw all of this again.
const Overview = memo(function Overview({ stats }) {
  const maxPartyBar = Math.max(1, ...stats.parties.map((p) => p.total));
  const maxSectorBar = Math.max(1, ...stats.sectorBars.map((s) => s.total));
  const taggedPct = stats.totalValue > 0 ? Math.round((stats.taggedValue / stats.totalValue) * 100) : 0;
  const people = stats.types.find((t) => t.type === "person")?.share ?? 0;

  return (
    <>
      <PageHeader
        icon={IconPartyFinance}
        title="Who funds the parties"
        subtitle="Donations made directly to political parties over the latest 12 months on record. This is a separate system from MPs' own declared interests, regulated and published by the Electoral Commission rather than Parliament."
        maxWidth={900}
      />

      <PageLead
        colour="#E8741A"
        figure={{ value: shortMoney(stats.totalValue), label: "given by donors", sub: stats.to ? `in the 12 months to ${formatDate(stats.to)}` : "in 12 months" }}
        facts={[
          { value: String(stats.parties.filter((p) => p.total > 0).length), label: "parties received money", sub: "from registered donors" },
          { value: shortMoney(stats.parties[0]?.total), label: `went to ${stats.parties[0]?.name?.replace(/ and Unionist Party/, "")}`, sub: `${Math.round(((stats.parties[0]?.total ?? 0) / Math.max(1, stats.totalValue)) * 100)}% of the total`, share: (stats.parties[0]?.total ?? 0) / Math.max(1, stats.totalValue) },
          { value: `${Math.round(people * 100)}%`, label: "came from individual people", sub: "rather than companies, unions or clubs", share: people },
        ]}
        steps={[
          { title: "Start with the totals", text: "The bars show how much each party was given. Longer means more money." },
          { title: "See who gave it", text: "People, companies, unions or clubs, as the register records each donor. Below it, businesses are grouped by industry where that can be shown with confidence." },
          { title: "Open a party", text: "The list further down opens to name that party's biggest donors, with what is known about each." },
        ]}
      />

      <PartyFlow rows={stats.yearRows} to={stats.to} colourOf={ecPartyColor} />

      {/* The actual numbers, first — this used to sit below a rules
          explainer and three separate text boxes, most of which just
          repeated what the page subtitle already says. Real content
          belongs above the reference material, not after it. */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 24, marginTop: 24, marginBottom: 20 }}>
        <section className="pf-board" data-no-balance="">
          <h2 className="pf-board-h">Given by donors, by party</h2>
          <WhatThisMeans result={partyConcentrationMeaning({ parties: stats.parties })} style={{ marginTop: 0, marginBottom: 14 }} />
          <BarList rows={stats.parties.filter((p) => p.total > 0).map((p) => ({ key: p.name, label: p.name, total: p.total, share: p.total / Math.max(1, stats.totalValue), colour: p.color }))} max={maxPartyBar} />
          {stats.parties.length === 0 && <p className="pf-board-note">No data yet. Check back after the next daily update.</p>}
        </section>

        <div className="pf-side">
        <section className="pf-board" data-no-balance="">
          <h2 className="pf-board-h">Who the money came from</h2>
          <p className="pf-board-note">The type of donor the Electoral Commission records. Nothing is guessed from a name.</p>
          <BarList rows={stats.types.map((t) => ({ key: t.type, label: t.label, total: t.total, share: t.share }))} max={stats.totalValue} />
        </section>

        <section className="pf-board" data-no-balance="">
          <h2 className="pf-board-h">Money by industry</h2>
          <p className="pf-board-note">
            {stats.totalValue > 0
              ? `£${Math.round(stats.taggedValue).toLocaleString()} of £${Math.round(stats.totalValue).toLocaleString()} matched to an industry (${taggedPct}%): the rest is people, clubs, and businesses whose industry cannot be told for certain. Every trade union can be placed but only ${Math.round((stats.companyTagged / Math.max(1, stats.companyValue)) * 100)}% of the money from companies can, so unions look bigger here beside business than they are.`
              : "Across all parties, where confidently identifiable"}
          </p>
          <BarList rows={stats.sectorBars.map((x) => ({ key: x.sector, label: x.sector, total: x.total, colour: x.color }))} max={maxSectorBar} />
          {stats.sectorBars.length === 0 && <p className="pf-board-note">No sector-tagged donations yet.</p>}
        </section>
        </div>
      </div>

      <div
        style={{
          background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 12, padding: "12px 16px",
          marginBottom: 32, maxWidth: "none", fontFamily: FONT_BODY, fontSize: 12.5, lineHeight: 1.55, color: COLORS.inkSoft,
        }}
      >
        {stats.publicValue > 0 && <>These totals leave out <strong style={{ color: COLORS.ink }}>£{Math.round(stats.publicValue).toLocaleString()}</strong> of public money paid to parties in the same period, which is shown inside each party&apos;s box. </>}
        <strong style={{ color: COLORS.ink }}>Missing a donation you saw in the news?</strong> Parties file quarterly,
        with up to 20 working days after the quarter ends, so recent press reports can lag the official register by
        a few months. That's a gap in the reporting timeline, not in this site's data; it's picked up automatically
        once filed.
      </div>

      <PartyFinanceRulesSection />
    </>
  );
});

export default function PartyFinances() {
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  // Which party is open. `swapped` names one that is taken away at once because another was pressed while it was open; the pressed card then stays where it is on screen.
  const [box, setBox] = useState({ open: null, swapped: null });
  const openBox = useRef(null);
  const togglePartyBox = useCallback((name, button) => {
    const before = openBox.current;
    const next = before === name ? null : name;
    const swapped = next !== null && before !== null ? before : null;
    openBox.current = next;
    const top = button.getBoundingClientRect().top;
    flushSync(() => setBox({ open: next, swapped }));
    if (swapped) window.scrollBy({ top: button.getBoundingClientRect().top - top, behavior: "instant" });
  }, []);

  useEffect(() => {
    async function load() {
      const data = await fetchAllRows(() =>
        supabase
          .from("party_donations")
          .select("id, party_name, donor_name, donor_status, value, donation_type, accepted_date, received_date, ec_ref, company_registration_number")
          .not("value", "is", null)
          .not("donor_name", "is", null)
          .order("id", { ascending: true })
      );
      setRows(listedDonations(data));
    }
    load().catch(() => setFailed(true));
  }, []);

  const stats = useMemo(() => {
    if (!rows) return null;
    const year = latestTwelveMonths(rows);
    const publicTotals = new Map(); // party -> Map(who paid -> total)

    let totalValue = 0;
    let taggedValue = 0;
    let companyValue = 0;
    let companyTagged = 0;
    const partyTotals = new Map();
    const partyDonors = new Map(); // party -> Map(donorKey -> {name, total})
    const sectorTotals = new Map();
    const givingBy = new Map(); // donorKey -> Map(party -> total)
    const spellings = new Map(); // donorKey -> every spelling the register used

    for (const row of year.rows) {
      const value = row.value ?? 0;
      const rawName = row.donor_name.trim();
      const donorGroupKey = donorKey(rawName);
      if (!donorGroupKey) continue;
      if (!spellings.has(donorGroupKey)) spellings.set(donorGroupKey, []);
      spellings.get(donorGroupKey).push(rawName);

      if (isPublicMoney(row)) {
        const paid = publicTotals.get(row.party_name) ?? new Map();
        paid.set(donorGroupKey, (paid.get(donorGroupKey) ?? 0) + value);
        publicTotals.set(row.party_name, paid);
        continue;
      }

      totalValue += value;
      partyTotals.set(row.party_name, (partyTotals.get(row.party_name) ?? 0) + value);

      if (!partyDonors.has(row.party_name)) partyDonors.set(row.party_name, new Map());
      const donorMap = partyDonors.get(row.party_name);
      const existing = donorMap.get(donorGroupKey);
      donorMap.set(donorGroupKey, {
        key: donorGroupKey,
        total: (existing?.total ?? 0) + value,
        status: row.donor_status,
        facts: addFact(existing?.facts, row),
      });
      // the same donor's giving across every party, so a donor's box can say who else they gave to
      const given = givingBy.get(donorGroupKey) ?? new Map();
      given.set(row.party_name, (given.get(row.party_name) ?? 0) + value);
      givingBy.set(donorGroupKey, given);

      const sector = industryOf(getDonorSector(rawName));
      if (typeOfStatus(row.donor_status) === "company") {
        companyValue += value;
        if (sector) companyTagged += value;
      }
      if (sector) {
        taggedValue += value;
        sectorTotals.set(sector, (sectorTotals.get(sector) ?? 0) + value);
      }
    }

    const parties = [...new Set([...partyTotals.keys(), ...publicTotals.keys()])]
      .map((name) => ({
        name,
        total: partyTotals.get(name) ?? 0,
        publicMoney: [...(publicTotals.get(name) ?? [])].map(([key, total]) => ({ name: bestSpelling(spellings.get(key)), total })).sort((a, b) => b.total - a.total),
        color: ecPartyColor(name),
        donors: [...(partyDonors.get(name)?.values() ?? [])]
          .map((d) => ({ ...d, name: bestSpelling(spellings.get(d.key)), others: [...(givingBy.get(d.key) ?? [])].filter(([party]) => party !== name).sort((a, b) => b[1] - a[1]) }))
          .sort((a, b) => b.total - a.total),
      }))
      .sort((a, b) => b.total - a.total);

    const sectorBars = [...sectorTotals.entries()]
      .map(([sector, total]) => ({ sector, total, color: sectorColor(sector) }))
      .sort((a, b) => b.total - a.total);

    const publicValue = parties.reduce((n, p) => n + p.publicMoney.reduce((m, x) => m + x.total, 0), 0);
    const types = byDonorType(year.rows.filter((row) => !isPublicMoney(row) && donorKey(row.donor_name.trim())));
    return { totalValue, publicValue, taggedValue, companyValue, companyTagged, parties, sectorBars, types, to: year.to, yearRows: year.rows };
  }, [rows]);

  if (!stats) {
    return (
      <div className="editorial" style={{ padding: PAGE_PADDING }}>
        <PageHeader icon={IconPartyFinance} title="Who funds the parties" subtitle="Donations made directly to political parties over the latest 12 months on record. This is a separate system from MPs' own declared interests, regulated and published by the Electoral Commission rather than Parliament." />
        {failed ? <LoadFailedNote item="the party donation figures" /> : <Loading />}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: PAGE_PADDING }}>
      <div className="editorial-body">

      <Overview stats={stats} />

      <div style={{ marginBottom: 16, marginTop: 8 }}>
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, marginBottom: 4 }}>Party by Party</h2>
        <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 0, marginBottom: 0 }}>
          Click a party to see its largest individual donors in this period.
        </p>
      </div>

      <div className="pf-list">
        {stats.parties.map((p, i) => <PartyCard key={p.name} p={p} i={i} to={stats.to} share={p.total / Math.max(1, stats.totalValue)} isOpen={box.open === p.name} quick={box.swapped === p.name} onToggle={togglePartyBox} />)}
      </div>

      <PhotoCredits parties={stats.parties} />

      {donorSectorMetadata.generatedAt && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 14, maxWidth: "none" }}>
          Industries last checked {new Date(donorSectorMetadata.generatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}.
          A donor has the same industry wherever it appears on the site.
        </div>
      )}
      </div>
    </div>
  );
}

function RuleCard({ title, children }) {
  return (
    <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14, padding: "18px 20px", minWidth: 0 }}>
      <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 16.5, color: COLORS.ink, margin: "0 0 10px" }}>{title}</h3>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {children}
      </ul>
    </div>
  );
}

function RuleBullet({ children }) {
  return (
    <li style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <span style={{ marginTop: 7, width: 4, height: 4, borderRadius: "50%", background: COLORS.accent, flexShrink: 0 }} />
      <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55 }}>{children}</span>
    </li>
  );
}

function PartyFinanceRulesSection() {
  return (
    <div style={{ marginTop: 24, marginBottom: 4, maxWidth: "none" }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 21, color: COLORS.ink, marginBottom: 4 }}>
        How Party Funding Is Actually Regulated
      </h2>
      <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 0, marginBottom: 18, maxWidth: TEXT_WIDTH }}>
        A quick, straightforward guide to the rules behind the numbers below, set out in the Political Parties,
        Elections and Referendums Act 2000 (as amended), and enforced by the Electoral Commission.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 16 }}>
        <RuleCard title="What counts as a reportable donation">
          <RuleBullet>
            Cash, gifts, loans on non-commercial terms, sponsorship, and free or discounted services all count, not just cheques.
          </RuleBullet>
          <RuleBullet>
            A party has to report any single donation over <strong style={{ color: COLORS.ink }}>£11,180</strong> to
            its central organisation, or <strong style={{ color: COLORS.ink }}>£2,230</strong> to one of its local
            accounting units (a constituency association, for example), thresholds set well below what MPs
            themselves have to declare.
          </RuleBullet>
          <RuleBullet>
            Reports go to the Electoral Commission quarterly in normal times, and weekly during the run-up to an
            election, which is why donation activity often spikes sharply just before one.
          </RuleBullet>
        </RuleCard>

        <RuleCard title="Who is allowed to give">
          <RuleBullet>
            Only "permissible" UK sources can donate: registered voters, companies that trade in the UK, trade
            unions, and a handful of other UK-based organisations.
          </RuleBullet>
          <RuleBullet>
            Foreign money and anonymous donations are banned outright: a party that accepts one is legally required
            to hand it back or forfeit it to the Treasury.
          </RuleBullet>
          <RuleBullet>
            Donating is separate from spending: parties also face their own campaign spending limits at elections,
            a different cap from how much they're allowed to raise.
          </RuleBullet>
        </RuleCard>

        <RuleCard title={'Not every "donor" below is a donor'}>
          <RuleBullet>
            Entries like "House of Commons" or "Electoral Commission" aren't gifts from a person or company, they're{" "}
            <strong style={{ color: COLORS.ink }}>Short Money</strong> and{" "}
            <strong style={{ color: COLORS.ink }}>Policy Development Grants</strong>, state funding Parliament pays
            opposition parties to do their job.
          </RuleBullet>
          <RuleBullet>
            The House of Lords equivalent is called <strong style={{ color: COLORS.ink }}>Cranborne Money</strong>;
            the devolved legislatures each run their own version too.
          </RuleBullet>
          <RuleBullet>
            The register records both the same way, so this site labels the state-funding ones explicitly wherever
            they appear below, rather than letting them read as a mega-donation from an anonymous "donor."
          </RuleBullet>
        </RuleCard>
      </div>
    </div>
  );
}
