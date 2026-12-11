import { useMemo } from "react";
import { COLORS, FONT_BODY, numeric } from "../theme";
import { sectorColor } from "../lib/donorSectors";
import { moneyProfile, concentrationPhrase, UNNAMED_PAYER } from "../lib/mpMoney";
import { rate } from "../lib/registerRows";
import { CardShell } from "./MpCards";
import { isDonorName } from "../lib/donorNameRules";
import { useAbout } from "./useAbout";
import AboutName from "./AboutName";

// The money side of an MP at a glance: the total declared, who it came from and how concentrated it is, with each source linking
// to Trace a donor so you can see everyone else they have given to.

const money = (n) => `£${Math.round(n).toLocaleString("en-GB")}`;
const traceHref = (name) => `#/followTheMoney/${encodeURIComponent(name)}`;

export default function MpMoneyProfile({ interests, loading }) {
  const profile = useMemo(() => moneyProfile(interests), [interests]);
  const [openAbout, aboutDialog] = useAbout();
  if (loading || !profile) return null;
  const top = profile.top;

  return (
    <CardShell title="Where the money came from">
      {profile.sources > 0 && (<>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "4px 12px" }}>
        <span style={{ ...numeric, fontSize: 30, fontWeight: 700, letterSpacing: "-0.03em", color: COLORS.ink, lineHeight: 1.1 }}>{money(profile.total)}</span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft }}>
          declared, from {profile.sources} {profile.sources === 1 ? "source" : "sources"}
        </span>
      </div>
      <p style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.55, margin: "8px 0 0" }}>
        {concentrationPhrase(profile)}
        {profile.topSector && profile.topSector.share >= 0.05 && <> The biggest industry is <strong>{profile.topSector.sector}</strong>, at {Math.round(profile.topSector.share * 100)}% of the total.</>}
      </p>
      <dl style={{ display: "flex", flexWrap: "wrap", gap: 8, margin: "12px 0 0" }}>
        {profile.byKind.map((k) => (
          <div key={k.kind} style={{ display: "flex", gap: 6, border: `1px solid ${COLORS.hairline}`, borderRadius: 999, padding: "4px 11px", fontFamily: FONT_BODY, fontSize: 12 }}>
            <dt style={{ color: COLORS.inkSoft }}>{k.label}</dt>
            <dd style={{ ...numeric, margin: 0, fontWeight: 700, color: COLORS.ink }}>{money(k.total)}</dd>
          </div>
        ))}
      </dl>

      <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0, display: "grid", gap: 10 }}>
        {top.map((s) => {
          const colour = s.sector ? sectorColor(s.sector) : COLORS.inkSoft;
          return (
            <li key={s.key}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 10 }}>
                {s.name === UNNAMED_PAYER ? <span style={{ minWidth: 0, fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{s.name}</span> : <AboutName name={s.name} kind="donor" open={openAbout} register={[["Declared by this MP", `${money(s.total)}${s.count > 1 ? ` across ${s.count} entries` : ""}`]]} more={[{ text: "Trace everyone it has given to", href: traceHref(s.name) }]} style={{ minWidth: 0, fontSize: 13.5, fontWeight: 600, color: COLORS.ink, textDecorationColor: `${COLORS.inkSoft}66`, fontFamily: FONT_BODY }}>{s.name}</AboutName>}
                <span style={{ ...numeric, flexShrink: 0, fontSize: 13.5, fontWeight: 600, color: COLORS.ink }}>{money(s.total)}</span>
              </div>
              <div aria-hidden="true" style={{ height: 7, borderRadius: 4, background: COLORS.paper, overflow: "hidden", marginTop: 5 }}>
                <div style={{ height: "100%", width: `${Math.max(3, s.share * 100)}%`, borderRadius: 4, background: colour }} />
              </div>
              <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 3 }}>
                {Math.round(s.share * 100)}% of the total{s.sector ? ` · ${s.sector}` : ""}{s.count > 1 ? ` · ${s.count} entries` : ""}
              </div>
            </li>
          );
        })}
      </ul>
      {profile.sources > top.length && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, marginTop: 10 }}>And {profile.sources - top.length} smaller {profile.sources - top.length === 1 ? "source" : "sources"}. Everything is listed under the Money tab.</div>
      )}
      </>)}
      {profile.regular.length > 0 && (
        <div style={{ marginTop: profile.sources > 0 ? 14 : 0, fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.55 }}>
          <strong>Regular pay{profile.sources > 0 ? ", not in the total" : ""}</strong>
          <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>
            {profile.regular.map((r, i) => <li key={r.source_url ?? i}>{money(r.value_amount)}{rate(r)}{isDonorName(r.donor_name) ? ` from ${r.donor_name}` : ""}</li>)}
          </ul>
          <span style={{ fontSize: 11.5, color: COLORS.inkSoft }}>The register gives the rate, not how much has been paid so far.</span>
        </div>
      )}
      <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, lineHeight: 1.5, marginTop: 10 }}>
        The total is donations, gifts, visits abroad and one-off pay that have a named source and a value. Tap a name to read about it and trace it. A declared interest is not evidence of influence.
      </div>
      {aboutDialog}
    </CardShell>
  );
}
