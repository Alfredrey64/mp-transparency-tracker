import { rankOf, headOf, bySeniority } from "../lib/cabinetRank";
import { useState, useEffect } from "react";
import ExpandGrid from "./ExpandGrid";
import Avatar from "./CabinetAvatar";
import CabinetTable from "./CabinetTable";
import { m as motion } from "motion/react";
import { supabase } from "../supabaseClient";
import { COLORS, FONT_DISPLAY, FONT_BODY, PAGE_PADDING, readable } from "../theme";
import { partyColour, formatDate, stripHtml } from "../lib/format";
import { PageHeader } from "./shared";
import { LoadFailedNote } from "./LoadFailedNote";
import { IconCabinet } from "./icons";
import { withScrollPreserved } from "../lib/preserveScroll";
import Loading from "./Loading";
import "../cabinet.css";
import { byDepartment } from "../lib/cabinetSeats";

// Specific descriptions for the most senior, best-known titles — checked in
// order, so a more specific match (e.g. a named department) wins over a
// broader one. Anything that doesn't match falls back to its department's
// own line (see lib/cabinetSeats.js), which is always accurate even if less
// specific to that particular minister's exact brief.
const ROLE_DESCRIPTIONS = [
  { test: /^prime minister/i, text: "Leads the government, chairs Cabinet, appoints and dismisses ministers, and answers to the Commons every week at Prime Minister's Questions." },
  { test: /chancellor of the exchequer/i, text: "The government's chief finance minister, sets tax policy, controls public spending, and delivers the annual Budget." },
  { test: /chief secretary to the treasury/i, text: "The Treasury's second-in-command on spending, negotiates every other department's budget and polices public spending discipline." },
  { test: /home secretary/i, text: "Runs the Home Office, responsible for policing, immigration, counter-terrorism, and public safety." },
  { test: /foreign secretary/i, text: "Leads UK diplomacy and foreign policy, and represents the UK abroad." },
  { test: /secretary of state for defence/i, text: "Oversees the armed forces and the UK's defence and national security policy." },
  { test: /lord chancellor/i, text: "The government's most senior legal officer, traditionally combined with the role of Justice Secretary, responsible for the courts system and judicial independence." },
  { test: /attorney general/i, text: "The government's chief legal adviser on matters of law and international law." },
  { test: /solicitor general/i, text: "Deputises for the Attorney General as a government legal adviser." },
  { test: /chancellor of the duchy of lancaster/i, text: "A senior Cabinet Office role, traditionally used flexibly for cross-government coordination and special projects." },
  { test: /leader of the house/i, text: "Organises government business in the Commons and represents the government's interests to MPs." },
  { test: /chief whip|treasurer of hm household|parliamentary secretary to the treasury/i, text: "Enforces party discipline and manages the parliamentary timetable: the government's most senior whip." },
  { test: /secretary of state for health/i, text: "Runs the Department of Health and Social Care, responsible for the NHS and social care policy in England." },
  { test: /secretary of state for education/i, text: "Runs the Department for Education, responsible for schools, colleges, universities and apprenticeships." },
  { test: /secretary of state for.*business/i, text: "Runs the government's business, trade and industrial strategy department." },
  { test: /secretary of state for energy/i, text: "Responsible for the UK's energy supply and its net zero climate targets." },
  { test: /deputy prime minister/i, text: "Deputises for the Prime Minister, and, combined with a departmental role, usually leads on housing and local government too." },
  { test: /secretary of state for housing/i, text: "Runs housing policy, funds local councils, and oversees local government in England." },
  { test: /secretary of state for transport/i, text: "Runs national transport policy, roads, rail, aviation and maritime." },
  { test: /secretary of state for environment/i, text: "Runs farming, fishing, environment and food policy." },
  { test: /secretary of state for culture/i, text: "Runs arts, media, sport, tourism and digital policy." },
  { test: /secretary of state for work and pensions/i, text: "Runs the benefits system, the state pension, and employment support." },
  { test: /secretary of state for science/i, text: "Runs science, research and technology policy." },
  { test: /secretary of state for scotland/i, text: "Represents Scotland's interests in the UK government, and the UK government's interests in Scotland." },
  { test: /secretary of state for wales/i, text: "Represents Wales's interests in the UK government, and the UK government's interests in Wales." },
  { test: /secretary of state for northern ireland/i, text: "Represents Northern Ireland's interests in the UK government, and oversees the UK government's role in the devolved settlement there." },
];

function roleDescriptionFor(role, dept) {
  const specific = ROLE_DESCRIPTIONS.find((r) => r.test.test(role ?? ""));
  if (specific) return specific.text;
  return dept.what || null;
}

function useCabinet() {
  const [members, setMembers] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from("politicians")
        .select("id, name, party, party_colour, constituency, thumbnail_url, cabinet_role, cabinet_role_start_date, biography")
        .not("cabinet_role", "is", null)
        .order("cabinet_role_start_date", { ascending: true });
      setFailed(Boolean(error));
      setMembers(data ?? []);
    }
    load();
  }, []);

  return { members, failed };
}

// A minister as a card. Pressing it opens the details as a panel under the row of cards (see CabinetPanel and ExpandGrid), so no card grows beside shorter ones.
function CabinetCard({ member, index, onToggle, open, panelId, boss }) {
  const color = partyColour(member.party_colour, COLORS.inkSoft);
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      whileHover={{ borderColor: color, transition: { duration: 0.15, delay: 0 } }}
      transition={{ duration: 0.32, delay: Math.min(index ?? 0, 8) * 0.03, ease: "easeOut" }}
      style={{
        background: COLORS.paperCard, border: `1px solid ${open ? color : COLORS.hairline}`, boxShadow: `var(--shadow-1), inset 0 3px 0 ${color}${open ? `, 0 0 0 3px ${color}33` : ""}`, borderRadius: 14, padding: 20,
      }}
    >
      <button onClick={() => withScrollPreserved(onToggle)} aria-expanded={open} aria-controls={panelId} style={{ display: "block", width: "100%", background: "none", border: "none", padding: 0, cursor: "pointer", textAlign: "left" }}>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          <Avatar url={member.thumbnail_url} name={member.name} color={color} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17.5, color: COLORS.ink, lineHeight: 1.3 }}>{member.name}</div>
            <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 13, color: readable(color), marginTop: 3, lineHeight: 1.35 }}>{member.cabinet_role}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 7 }}>
              <span className="cab-rank" data-rank={rankOf(member.cabinet_role)}>{RANK_LABEL[rankOf(member.cabinet_role)]}</span>
              {boss && <span className="cab-boss">Works for {boss.name}</span>}
            </div>
            {/* the dot stays beside the first line however long the party and seat are */}
            <div style={{ display: "flex", alignItems: "flex-start", gap: 6, marginTop: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0, marginTop: 6 }} />
              <span style={{ fontFamily: FONT_BODY, fontSize: 12, color: COLORS.inkSoft, minWidth: 0 }}>
                {member.party} · {member.constituency}
              </span>
            </div>
            {member.cabinet_role_start_date && (
              <div style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, marginTop: 3 }}>
                In role since {formatDate(member.cabinet_role_start_date)}
              </div>
            )}
          </div>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} style={{ flexShrink: 0, color: COLORS.inkSoft, fontSize: 13, marginTop: 4 }}>▾</motion.span>
        </div>
      </button>
    </motion.div>
  );
}

// What opens under the row when a minister is pressed: what their role does, their biography and a link to their profile.
function CabinetPanel({ member, dept, onViewProfile }) {
  const color = partyColour(member.party_colour, COLORS.inkSoft);
  const bio = stripHtml(member.biography);
  const roleText = roleDescriptionFor(member.cabinet_role, dept);
  return (
    <div style={{ border: `1px solid ${color}`, borderRadius: 14, background: `color-mix(in srgb, ${color} 5%, ${COLORS.paperCard})`, boxShadow: `inset 0 4px 0 ${color}`, padding: "20px 22px 18px" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 17, fontWeight: 700, color: COLORS.ink, marginBottom: 12, lineHeight: 1.25 }}>{member.name}, {member.cabinet_role}</div>
      {roleText && (
        <div style={{ background: `${color}0d`, border: `1px solid ${color}33`, borderRadius: 10, padding: "10px 13px", marginBottom: 14 }}>
          <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: readable(color), textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
            What this role does
          </div>
          <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.ink, lineHeight: 1.55 }}>{roleText}</div>
        </div>
      )}
      <div style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 11, color: COLORS.inkSoft, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 8 }}>
        Biography
      </div>
      {bio ? (
        <div style={{ fontFamily: FONT_DISPLAY, fontSize: 14, color: COLORS.ink, lineHeight: 1.6, marginBottom: 14 }}>{bio}</div>
      ) : (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13, color: COLORS.inkSoft, marginBottom: 14 }}>No official biography published for this MP yet.</div>
      )}
      {onViewProfile && (
        <button
          onClick={() => onViewProfile(member)}
          style={{ fontFamily: FONT_BODY, fontWeight: 700, fontSize: 12.5, color: readable(color), background: "none", border: "none", padding: 0, cursor: "pointer" }}
        >
          View full MP profile, donations, votes & more
        </button>
      )}
    </div>
  );
}

const RANK_LABEL = ["Prime Minister", "Heads a department", "Minister of State", "Junior minister", "Other role"];
export default function Cabinet({ onViewProfile }) {
  const { members, failed } = useCabinet();
  const groups = members ? byDepartment(members) : [];

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: PAGE_PADDING }}>
      <PageHeader
        icon={IconCabinet}
        kicker="Cabinet"
        title="Who's in Cabinet"
        subtitle="Who heads each part of government, who works for them, and what their jobs involve. It comes from the official record of government posts and is kept up to date."
      />

      {members === null && (
        <Loading />
      )}
      {members !== null && failed && (
        <div style={{ marginTop: 24 }}>
          <LoadFailedNote item="the Cabinet list" />
        </div>
      )}
      {members !== null && !failed && members.length === 0 && (
        <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, color: COLORS.inkSoft, marginTop: 24 }}>
          No Cabinet roles are currently recorded. Check back after the next daily update.
        </div>
      )}

      {groups.length > 1 && <CabinetTable groups={groups} onViewProfile={onViewProfile} />}

      {groups.map((g, gi) => {
        const head = headOf(g.members);
        return (
          <div key={g.key} id={`cabinet-${g.key}`} style={{ marginTop: gi === 0 ? 32 : 40, scrollMarginTop: 90 }}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.3 }}
              style={{ display: "flex", alignItems: "baseline", gap: 10, marginBottom: 6 }}
            >
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: g.colour, flexShrink: 0 }} />
              <h2 style={{ margin: 0, fontFamily: FONT_DISPLAY, fontSize: 19, fontWeight: 600, color: COLORS.ink }}>{g.name}</h2>
              <span style={{ flex: 1, height: 1, background: COLORS.hairline }} />
              <span style={{ fontFamily: FONT_BODY, fontSize: 11.5, color: COLORS.inkSoft, flexShrink: 0 }}>
                {g.members.length} {g.members.length === 1 ? "minister" : "ministers"}
              </span>
            </motion.div>
            {g.what && (
              <div style={{ fontFamily: FONT_BODY, fontSize: 12.5, color: COLORS.inkSoft, lineHeight: 1.55, marginBottom: 16, paddingLeft: 18 }}>
                {g.what}
              </div>
            )}
            <ExpandGrid
              items={bySeniority(g.members)}
              itemKey={(m) => m.id}
              min={320}
              label={(m) => `${m.name}: role and biography`}
              card={(m, { open, toggle, index, panelId }) => <CabinetCard key={m.id} member={m} index={index} open={open} onToggle={toggle} panelId={panelId} boss={head && head !== m && rankOf(m.cabinet_role) > 1 && g.key !== "other" ? head : null} />}
              panel={(m) => <CabinetPanel member={m} dept={g} onViewProfile={onViewProfile} />}
            />
          </div>
        );
      })}
    </div>
  );
}
