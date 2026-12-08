import { useState, useEffect, useMemo } from "react";
import PageLead from "./PageLead";
import { shortMoney } from "../lib/shortMoney";
import WhatThisMeans from "./WhatThisMeans";
import { concentrationMeaning } from "../lib/moneyMeaning";
import { everydayShort } from "../lib/everyday";
import { m as motion, AnimatePresence } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING } from "../theme";
import { getDonorSector, sectorColor, donorSectorMetadata, industryOf, fromCompaniesHouse } from "../lib/donorSectors";
import { partyColour, formatDate } from "../lib/format";
import { donorKey, bestSpelling } from "../lib/donorIdentity";
import { uniqueEntries } from "../lib/registerRows";
import { isFunding, oneRowPerEntry } from "../lib/moneyKinds";
import { PageHeader } from "./shared";
import { GlossaryTerm } from "./GlossaryTerm";
import { IconInfluence } from "./icons";
import SectorIcon from "./SectorIcon";
import { shortParty } from "../lib/seatElections";
import "../donors.css";
import ExpandGrid from "./ExpandGrid";
import { CompanyDonorsView } from "./CompanyDonorsView";
import { withScrollPreserved } from "../lib/preserveScroll";
import { fetchAllRows } from "../lib/supabasePagination";
import { LoadFailedNote } from "./MpCards";
import Loading from "./Loading";

const UNTAGGED_COLOR = COLORS.inkSoft;
const UNTAGGED_LABEL = "Individuals and unclassified donors";

export default function DonorsLobbying() {
  const [rows, setRows] = useState(null);
  const [failed, setFailed] = useState(false);
  const [expandedDonor, setExpandedDonor] = useState(null);
  const [view, setView] = useState("byDonor");

  useEffect(() => {
    async function load() {
      const data = await fetchAllRows(() =>
        supabase
          .from("financial_interests")
          .select("donor_name, value_amount, date_registered, source_url, category, politicians(id, name, party, party_colour)")
          .not("value_amount", "is", null)
          .not("donor_name", "is", null)
          .order("id", { ascending: true })
      );
      setRows(uniqueEntries(data).filter(isFunding));
    }
    load().catch(() => setFailed(true));
  }, []);

  const stats = useMemo(() => {
    if (!rows) return null;

    let totalValue = 0;
    let taggedValue = 0;
    const sectorTotals = new Map();
    const sectorByMp = new Map(); // sector -> Map(mpName -> {total, partyColor})
    const sectorDetail = new Map(); // sector -> [{donor, mpName, partyColor, amount}]
    // Keyed by normalised identity, so "Silverstone" and "Silverstone Circuits
    // Ltd" merge into one donor instead of splitting the same money in two.
    const donorTotals = new Map();
    const donorMpDetail = new Map(); // normKey -> [{mpName, partyColor, amount, date}]

    for (const row of rows) {
      const amount = row.value_amount ?? 0;
      totalValue += amount;
      const tag = getDonorSector(row.donor_name);
      const sector = industryOf(tag);
      const mpName = row.politicians?.name ?? "Unknown MP";
      const mpPartyColor = partyColour(row.politicians?.party_colour, COLORS.inkSoft);

      if (sector) {
        taggedValue += amount;
        sectorTotals.set(sector, (sectorTotals.get(sector) ?? 0) + amount);

        if (!sectorByMp.has(sector)) sectorByMp.set(sector, new Map());
        const mpMap = sectorByMp.get(sector);
        const existing = mpMap.get(mpName);
        mpMap.set(mpName, { total: (existing?.total ?? 0) + amount, partyColor: mpPartyColor });

        if (!sectorDetail.has(sector)) sectorDetail.set(sector, []);
        sectorDetail.get(sector).push({ donor: row.donor_name.trim(), mpName, partyColor: mpPartyColor, amount });
      }

      const normKey = donorKey(row.donor_name);
      if (!normKey) continue;
      if (!donorTotals.has(normKey)) donorTotals.set(normKey, { spellings: [], total: 0, tag: null, mps: new Set() });
      const d = donorTotals.get(normKey);
      d.total += amount;
      if (tag) d.tag = tag;
      d.spellings.push(row.donor_name);
      if (mpName) d.mps.add(mpName);

      if (!donorMpDetail.has(normKey)) donorMpDetail.set(normKey, []);
      donorMpDetail.get(normKey).push({ mpName, partyColor: mpPartyColor, amount, date: row.date_registered ?? null });
    }

    const untaggedValue = totalValue - taggedValue;

    const sectorBars = [
      { sector: UNTAGGED_LABEL, total: untaggedValue, color: UNTAGGED_COLOR },
      ...[...sectorTotals.entries()].map(([sector, total]) => ({ sector, total, color: sectorColor(sector) })),
    ].sort((a, b) => b.total - a.total);

    const topDonors = [...donorTotals.entries()]
      .map(([normKey, d]) => ({
        key: normKey,
        name: bestSpelling(d.spellings),
        total: d.total,
        tag: d.tag,
        mpCount: d.mps.size,
        recipients: (donorMpDetail.get(normKey) ?? []).sort((a, b) => b.amount - a.amount),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 15);

    const sectorLeaderboards = [...sectorByMp.entries()]
      .map(([sector, mpMap]) => ({
        sector,
        color: sectorColor(sector),
        total: sectorTotals.get(sector),
        topMps: [...mpMap.entries()]
          .map(([name, v]) => ({ name, total: v.total, partyColor: v.partyColor }))
          .sort((a, b) => b.total - a.total)
          .slice(0, 3),
        allDonations: (sectorDetail.get(sector) ?? []).sort((a, b) => b.amount - a.amount),
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);

    return { totalValue, taggedValue, untaggedValue, sectorBars, topDonors, sectorLeaderboards };
  }, [rows]);

  // The photo, seat and party of the MPs named in the sector cards: one small lookup for the few shown, not a column on every row of the register.
  const [mpInfo, setMpInfo] = useState(() => new Map());
  useEffect(() => {
    const names = [...new Set((stats?.sectorLeaderboards ?? []).flatMap((s) => s.topMps.map((m) => m.name)))].filter((n) => n && n !== "Unknown MP");
    if (!names.length) return undefined;
    let alive = true;
    supabase.from("politicians").select("name, thumbnail_url, constituency, party").in("name", names)
      .then(({ data }) => { if (alive && data) setMpInfo(new Map(data.map((r) => [r.name, r]))); })
      .catch(() => {});
    return () => { alive = false; };
  }, [stats]);

  if (!stats) {
    return (
      <div className="editorial" style={{ padding: PAGE_PADDING }}>
        <PageHeader icon={IconInfluence} title="Who funds MPs" subtitle="Who is funding Parliament, grouped by industry where that can be identified with confidence. It is not a judgement on any MP's views." />
        {failed ? <LoadFailedNote item="the donation figures" /> : <Loading />}
      </div>
    );
  }

  const maxSectorBar = Math.max(1, ...stats.sectorBars.map((s) => s.total));
  const taggedPct = stats.totalValue > 0 ? Math.round((stats.taggedValue / stats.totalValue) * 100) : 0;

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconInfluence}
        title="Who funds MPs"
        subtitle="Who is funding Parliament, grouped by industry where that can be identified with confidence. It is not a judgement on any MP's views."
        maxWidth={900}
      />

      <div className="editorial-body">

      <PageLead
        colour="#E8741A"
        figure={{ value: shortMoney(stats.totalValue), label: "declared by MPs", sub: "donations, gifts and visits abroad in the register. Pay for work is not counted here" }}
        facts={[
          { value: oneRowPerEntry(rows).length.toLocaleString("en-GB"), label: "declarations counted" },
          { value: shortMoney(stats.topDonors[0]?.total), label: "from the biggest donor", sub: stats.topDonors[0]?.name, share: (stats.topDonors[0]?.total ?? 0) / Math.max(1, stats.totalValue) },
          { value: `${taggedPct}%`, label: "matched to an industry", sub: "the rest is individuals or could not be matched", share: taggedPct / 100 },
        ]}
        steps={[
          { title: "Money in, by industry", text: "The first panel groups what MPs declared by the kind of business behind it, so you can see which industries give most." },
          { title: "Who gave the most", text: "The donors list ranks single givers. Open one to see which MPs it gave to and when." },
          { title: "Know the limits", text: "A donation is not proof of influence. The panel at the foot explains how the matching works and what it cannot tell you." },
        ]}
      />

      <EducationSection />

      <div style={{ display: "flex", gap: 2, background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: 3, marginBottom: 24, width: "fit-content" }}>
        {[
          { key: "byDonor", label: "By Donor & Sector" },
          { key: "byCompany", label: "By Company" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => withScrollPreserved(() => setView(tab.key))}
            style={{
              position: "relative",
              fontFamily: FONT_BODY,
              fontSize: 13,
              fontWeight: 600,
              padding: "8px 18px",
              borderRadius: 999,
              border: "none",
              cursor: "pointer",
              background: "transparent",
              color: view === tab.key ? "#fff" : COLORS.inkSoft,
              transition: "color 0.15s",
            }}
          >
            {view === tab.key && (
              <motion.span
                layoutId="donors-view-pill"
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                style={{ position: "absolute", inset: 0, background: COLORS.accent, borderRadius: 999, zIndex: 0 }}
              />
            )}
            <span style={{ position: "relative", zIndex: 1 }}>{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
      {view === "byCompany" ? (
        <motion.div key="byCompany" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: "easeInOut" }}>
          <CompanyDonorsView />
        </motion.div>
      ) : (
        <motion.div key="byDonor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: "easeInOut" }}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        style={{
          background: COLORS.paperCard,
          border: `1px solid ${COLORS.hairline}`,
          borderRadius: 12,
          padding: "14px 18px",
          marginBottom: 28,
          maxWidth: "none",
          fontFamily: FONT_BODY,
          fontSize: 13, lineHeight: 1.6,
          color: COLORS.inkSoft,
        }}
      >
        £{Math.round(stats.taggedValue).toLocaleString()} of £{Math.round(stats.totalValue).toLocaleString()} in declared
        donations (<strong style={{ color: COLORS.ink }}>{taggedPct}%</strong>) is confidently matched to a donor's industry
        so far, using UK company records. The rest is made up of named individuals (deliberately not auto-matched to
        companies, to avoid mistaking a person for an unrelated business) and donors that couldn't be confidently identified.
        See "How this works" below for the full picture.
      </motion.div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(340px, 100%), 1fr))", gap: 24, marginBottom: 28 }}>
        <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14, padding: 20 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 15, color: COLORS.ink, marginBottom: 14 }}>
            Declared Value by Sector
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {stats.sectorBars.map((s) => (
              <div key={s.sector}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.ink, marginBottom: 4 }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <span className="dn-ico" style={{ "--sc": s.color }}><SectorIcon sector={s.sector === UNTAGGED_LABEL ? "Individuals" : s.sector} size={15} /></span>
                    <span>{s.sector}</span>
                  </span>
                  <span style={{ fontFamily: FONT_BODY, fontWeight: 700, color: COLORS.ink, flexShrink: 0 }}>£{Math.round(s.total).toLocaleString()}</span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: COLORS.paper, overflow: "hidden" }}>
                  <div style={{ width: `${(s.total / maxSectorBar) * 100}%`, height: "100%", borderRadius: 999, background: s.color }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14, padding: 20 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 15, color: COLORS.ink, marginBottom: 4 }}>
            Largest Donors Overall
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginBottom: 12 }}>
            By total declared value, across all MPs
          </div>
          <WhatThisMeans result={concentrationMeaning({ top: stats.topDonors.slice(0, 10).map((d) => d.total), total: stats.totalValue, count: 10 })} caveat="One donor giving to several MPs counts once here." style={{ marginTop: 0, marginBottom: 14 }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {stats.topDonors.map((d, i) => {
              const isOpen = expandedDonor === d.key;
              return (
                <motion.div
                  key={d.key}
                  initial={{ opacity: 0, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: i * 0.03 }}
                  style={{
                    paddingBottom: 8,
                    borderBottom: i < stats.topDonors.length - 1 && !isOpen ? `1px solid ${COLORS.hairline}` : "none",
                  }}
                >
                  <button
                    onClick={() => withScrollPreserved(() => setExpandedDonor(isOpen ? null : d.key))}
                    style={{
                      display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, width: "100%",
                      background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left",
                    }}
                    title={
                      fromCompaniesHouse(d.tag)
                        ? `Matched to ${d.tag.companyName} (Companies House ${d.tag.companyNumber}), SIC ${d.tag.sicCode}`
                        : d.tag?.source === "known-union-list"
                        ? "Identified from a manually curated list of known UK trade unions"
                        : d.tag?.source === "manual-override"
                        ? "Manually verified, automatic company matching was unreliable for this name"
                        : "Not confidently matched to a registered company"
                    }
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 6, fontFamily: FONT_DISPLAY, fontSize: 14, color: COLORS.ink }}>
                        <span style={{ minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</span>
                        <span style={{ flexShrink: 0, color: COLORS.inkSoft, fontSize: 11 }}>{isOpen ? "▾" : "▸"}</span>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 1 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: d.tag ? sectorColor(d.tag.sector) : UNTAGGED_COLOR, flexShrink: 0 }} />
                        <span style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft }}>
                          {d.tag?.sector ?? "Individual or unclassified"} · {d.mpCount} MP{d.mpCount === 1 ? "" : "s"}
                          {everydayShort(d.total) ? ` · ${everydayShort(d.total)}` : ""}
                        </span>
                      </div>
                    </div>
                    <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 700, color: COLORS.ink, flexShrink: 0 }}>
                      £{Math.round(d.total).toLocaleString()}
                    </div>
                  </button>
                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        style={{ overflow: "hidden" }}
                      >
                        <div style={{ padding: "8px 0 4px 4px", display: "flex", flexDirection: "column", gap: 6 }}>
                          {d.recipients.map((r, ri) => (
                            <div key={ri} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft }}>
                              <span style={{ display: "flex", alignItems: "center", gap: 5, overflow: "hidden" }}>
                                <span style={{ width: 6, height: 6, borderRadius: "50%", background: r.partyColor, flexShrink: 0 }} />
                                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.mpName}</span>
                                {r.date && <span style={{ opacity: 0.85, flexShrink: 0 }}>· {formatDate(r.date)}</span>}
                              </span>
                              <span style={{ fontFamily: FONT_BODY, fontWeight: 700, color: COLORS.ink, flexShrink: 0 }}>£{Math.round(r.amount).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 8 }}>
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 22, color: COLORS.ink, marginBottom: 4 }}>
          Who Receives the Most, By Sector
        </h2>
        <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 0, marginBottom: 16 }}>
          The top 3 MPs by declared value for each of the largest sectors.
        </p>
      </div>

      <ExpandGrid
        className="dn-grid"
        items={stats.sectorLeaderboards}
        itemKey={(s) => s.sector}
        min={370}
        gap={16}
        label={(s) => `${s.sector}: every gift and donation declared`}
        card={(s, { open, toggle, panelId }) => {
          const lead = s.topMps[0]?.total || 1;
          return (
            <article key={s.sector} className="dn-card" data-open={open ? "1" : "0"} style={{ "--sc": s.color }}>
              <header className="dn-card-head">
                <span className="dn-card-ico" aria-hidden="true"><SectorIcon sector={s.sector} size={26} /></span>
                <div className="dn-card-t">
                  <h3>{s.sector}</h3>
                  <p>{s.allDonations.length} {s.allDonations.length === 1 ? "gift or donation" : "gifts and donations"}</p>
                </div>
                <span className="dn-card-sum"><small>Total</small><b>{shortMoney(s.total)}</b><em>£{Math.round(s.total).toLocaleString()}</em></span>
              </header>
              <ol className="dn-rank">
                {s.topMps.map((mp, n) => {
                  const info = mpInfo.get(mp.name);
                  const share = s.total > 0 ? (mp.total / s.total) * 100 : 0;
                  return (
                    <li key={mp.name} style={{ "--pc": mp.partyColor }}>
                      <MpFace url={info?.thumbnail_url} name={mp.name} rank={n + 1} />
                      <span className="dn-who">
                        <b>{mp.name}</b>
                        <small>{[info?.constituency, info?.party && shortParty(info.party)].filter(Boolean).join(" · ") || "\u00a0"}</small>
                        <i style={{ "--w": mp.total / lead }} />
                      </span>
                      <span className="dn-amt"><b>£{Math.round(mp.total).toLocaleString()}</b><small>{share < 1 ? "under 1%" : `${Math.round(share)}%`} of the sector</small></span>
                    </li>
                  );
                })}
              </ol>
              <button type="button" className="dn-more" aria-expanded={open} aria-controls={panelId} onClick={toggle}>
                <span>{open ? "Hide the full list" : `See all ${s.allDonations.length}`}</span>
                <i className="dn-chev" aria-hidden="true" />
              </button>
            </article>
          );
        }}
        panel={(s) => (
          <div className="dn-card dn-panel" style={{ "--sc": s.color }}>
            <h3 className="dn-panel-title"><span className="dn-card-ico" aria-hidden="true"><SectorIcon sector={s.sector} size={20} /></span>{s.sector}: every gift and donation declared</h3>
            <div className="dn-all">
              {s.allDonations.slice(0, 40).map((don, di) => (
                <div key={di} className="dn-row" style={{ "--pc": don.partyColor }}>
                  <span><i />{don.donor} to {don.mpName}</span>
                  <b>£{Math.round(don.amount).toLocaleString()}</b>
                </div>
              ))}
              {s.allDonations.length > 40 && <div className="dn-row"><span>+{s.allDonations.length - 40} more not shown</span></div>}
            </div>
          </div>
        )}
      />
        </motion.div>
      )}
      </AnimatePresence>

      <div
        style={{
          background: COLORS.paperCard,
          border: `1px solid ${COLORS.hairline}`,
          borderTop: `4px solid ${COLORS.ink}`,
          borderRadius: 16,
          padding: "22px clamp(16px, 4vw, 26px)",
          maxWidth: "none",
        }}
      >
        <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 21, color: COLORS.ink, marginTop: 0, marginBottom: 10 }}>
          How This Works, and Its Limits
        </h2>
        <div style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.inkSoft, lineHeight: 1.7 }}>
          <p style={{ marginTop: 0 }}>
            Each declared donor is checked against UK Companies House records. If a confident match is found, the
            company's registered industry code is mapped to one of 16 broad sectors above. This tells you what
            industry the <em>donor</em> is in. It is not a claim about what the receiving MP believes or how they vote.
          </p>
          <ul style={{ margin: "0 0 12px", paddingLeft: 20 }}>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>People, clubs and associations are never given an industry</strong>,
              going by the type of donor the registers record. A business is checked against Companies House by the
              company number the registers give, or else by the same name. It is labelled only if it is still active, is
              not limited by guarantee, and its industry codes all point the same way. Anything uncertain is left without
              an industry rather than guessed at.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>Only the largest ~300 donors by value have been processed</strong>{" "}
              so far. This covers most of the money but not every entry in the register.
            </li>
            <li style={{ marginBottom: 8 }}>
              <strong style={{ color: COLORS.ink }}>A company's registered industry code can be a poor proxy</strong>{" "}
              for what a specific donation was actually for, especially for holding companies, consultancies, or PR firms.
            </li>
            <li style={{ marginBottom: 8 }}>
              Hover any donor name to see exactly which company record (or list) a tag came from.
            </li>
            <li>
              This shows correlation, not intent. It does not mean a donation caused any vote or position.
            </li>
          </ul>
        </div>
      </div>

      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 14, maxWidth: "none" }}>
        As of {new Date(donorSectorMetadata.generatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })},{" "}
        {donorSectorMetadata.donorsTagged} of the top {donorSectorMetadata.donorsConsidered} donors have a sector tag
        ({donorSectorMetadata.individualsSkipped} excluded as named individuals). See{" "}
        <span style={{ fontWeight: 600, color: COLORS.ink }}>Data & Methodology</span> for how tagging works, and how
        often it's brought up to date.
      </div>
      </div>
    </div>
  );
}

// A round portrait for an MP with a party-coloured ring and their rank in the corner; two letters stand in while the photo loads or if there is none.
function MpFace({ url, name, rank }) {
  const [bad, setBad] = useState(false);
  const letters = name.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className="dn-face" aria-hidden="true">
      {url && !bad ? <img src={url} alt="" loading="lazy" decoding="async" onError={() => setBad(true)} /> : <em>{letters}</em>}
      <i>{rank}</i>
    </span>
  );
}

function EducationCard({ title, children }) {
  return (
    <div style={{ background: COLORS.paperCard, border: `1px solid ${COLORS.hairline}`, borderRadius: 14, padding: "16px 18px", minWidth: 0 }}>
      <h3 style={{ fontFamily: FONT_DISPLAY, fontSize: 16.5, color: COLORS.ink, margin: "0 0 10px" }}>{title}</h3>
      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
        {children}
      </ul>
    </div>
  );
}

function Bullet({ children }) {
  return (
    <li style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
      <span style={{ marginTop: 7, width: 4, height: 4, borderRadius: "50%", background: COLORS.accent, flexShrink: 0 }} />
      <span style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.5 }}>{children}</span>
    </li>
  );
}

function EducationSection() {
  return (
    <div style={{ marginBottom: 32, maxWidth: "none" }}>
      <h2 style={{ fontFamily: FONT_DISPLAY, fontSize: 23, color: COLORS.ink, marginBottom: 8 }}>
        Money & Influence in Parliament, Explained
      </h2>
      <p style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 0, marginBottom: 18, maxWidth: 760 }}>
        Before the numbers: what these words actually mean, who regulates them, and why they're politically sensitive
        enough to have their own transparency rules.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(260px, 100%), 1fr))", gap: 16 }}>
        <EducationCard title={'What counts as a "donation"?'}>
          <Bullet>
            This page counts money and support for an MP's work, gifts and hospitality, and visits abroad paid for by others.
            Pay for work is shown on each MP's own page instead.
          </Bullet>
          <Bullet>
            All of these, with paid jobs, shareholdings and property, are declared in the public{" "}
            <a href="https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/parliamentary-commissioner-for-standards/registers-of-interests/register-of-members-financial-interests/" target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>
              Register of Members' Financial Interests
            </a>.
          </Bullet>
          <Bullet>
            Reporting thresholds are deliberately low: <strong style={{ color: COLORS.ink }}>£300</strong> for a
            single gift/hospitality, <strong style={{ color: COLORS.ink }}>£1,500</strong> for donations: both
            within 28 days of receipt.
          </Bullet>
          <Bullet>
            Donations can only legally come from permissible UK sources (registered voters, UK companies, unions), to keep foreign money out of UK politics.
          </Bullet>
          <Bullet>
            Party-level donations are a separate, higher Electoral Commission threshold: £11,180 (£2,230 for
            further donations from the same source in a year).
          </Bullet>
        </EducationCard>

        <EducationCard title={<>What is <GlossaryTerm term="Lobbying">lobbying</GlossaryTerm>?</>}>
          <Bullet>
            <strong style={{ color: COLORS.ink }}>In-house</strong>: a company's own "public affairs" staff
            contact MPs and ministers directly.
          </Bullet>
          <Bullet>
            <strong style={{ color: COLORS.ink }}>Consultant lobbying</strong>, paid agencies lobby on a client's
            behalf. The only kind covered by the{" "}
            <a href="https://www.legislation.gov.uk/ukpga/2014/4" target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>
              Lobbying Act 2014
            </a>{" "}
            register, and only for direct contact with a minister or permanent secretary, not backbench MPs. Most
            real lobbying, including nearly all in-house lobbying, falls outside it entirely.
          </Bullet>
          <Bullet>
            <strong style={{ color: COLORS.ink }}>APPGs</strong>, cross-party groups often funded or staffed by
            outside organisations with a stake in the topic. See the "APPG Memberships" tab.
          </Bullet>
          <Bullet>
            <strong style={{ color: COLORS.ink }}>The "revolving door"</strong>, former ministers taking jobs in
            industries they used to regulate, overseen (advisory only, not binding) by{" "}
            <a href="https://www.gov.uk/government/organisations/advisory-committee-on-business-appointments" target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>
              ACOBA
            </a>.
          </Bullet>
        </EducationCard>

        <EducationCard title="Why does it matter politically?">
          <Bullet>
            Legitimate side: campaigns cost money, and government benefits from hearing directly from affected
            industries, unions, and experts. Most declared interests here are exactly that, routine and lawful.
          </Bullet>
          <Bullet>
            Concern: money or privileged access could buy influence ordinary constituents don't get, as in the old phrase "cash for
            access."
          </Bullet>
          <Bullet>
            That's why disclosure rules exist and keep tightening, from 1990s "cash for questions" to more recent
            undercover lobbying stings.
          </Bullet>
          <Bullet>
            A declared donation isn't evidence of wrongdoing on its own. Transparency just lets you check the
            pattern yourself, rather than take it on trust.
          </Bullet>
        </EducationCard>
      </div>
    </div>
  );
}
