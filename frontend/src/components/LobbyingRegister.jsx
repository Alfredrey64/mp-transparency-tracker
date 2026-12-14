import { useState, useMemo } from "react";
import { Why, Chapter, Show, Pull, Cards } from "./story/Kit";
import CountUp from "./CountUp";
import { TwoRoutes, Iceberg } from "./story/LobbyArt";
import { COLORS, FONT_BODY, readable, TEXT_WIDTH } from "../theme";
import { PageHeader } from "./shared";
import { GlossaryTerm } from "./GlossaryTerm";
import { useGo } from "./story/useGo";
import { formatDate } from "../lib/format";
import { IconRegister, IconShield, IconGavel, IconSearch } from "./icons";
import LOBBYISTS from "../data/consultantLobbyists.json";

// Each investigation is drawn on a short timeline of its own: `months` are the labels along it, `from` is the index of the first month of the case, `to` the month after its last.
const MONTHS_2025 = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb"]; // July 2025 to February 2026
const MONTHS_2026 = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; // June to December 2026
const CASES = [
  {
    name: "Tony Blair Institute",
    months: MONTHS_2025,
    color: readable("#5A7FA6"),
    period: "Investigated October–December 2025",
    from: 3, to: 6,
    looked: "Whether it had carried out unregistered consultant lobbying.",
    found: "The Registrar concluded it had not, in relation to the matter under investigation.",
  },
  {
    name: "Chamber Group",
    months: MONTHS_2025,
    color: readable("#9C6B30"),
    period: "Investigated December 2025–February 2026",
    from: 5, to: 8,
    looked: "Also investigated for possible unregistered consultant lobbying.",
    found: "Also cleared: the Registrar found no breach in relation to the matter examined.",
  },
  {
    name: "George Freeman MP",
    months: MONTHS_2025,
    color: readable("#3F7D5C"),
    period: "Investigated July–October 2025",
    from: 0, to: 4,
    looked: "Investigated after leaked emails reported by The Times appeared to show him discussing parliamentary questions with the director of GHGSat, a firm paying him as an adviser after he'd been explicitly advised by ACOBA not to lobby on its behalf.",
    found: "Cleared on the narrow lobbying-registration question. See the Revolving Door page for the fuller story.",
  },
  {
    name: "Flint Global",
    months: MONTHS_2026,
    color: readable("#2C7DA0"),
    period: "Investigated July–November 2026",
    from: 1, to: 6,
    looked: "Whether Flint Global, a firm that is on the register, had failed to declare some registrable activity, including a breakfast roundtable it organised in March 2025 with a trade minister.",
    found: "The Registrar concluded the events she asked about were not registrable, because they did not appear to be on behalf of a client or in return for payment.",
  },
  {
    name: "SMMT",
    months: MONTHS_2026,
    color: readable("#B3262E"),
    period: "Investigated October–November 2026",
    from: 4, to: 6,
    looked: "Whether the Society of Motor Manufacturers and Traders, a trade body, is a consultant lobbyist and so should be on the register, after a statement on its website about lobbying and eight ministerial meetings listed in transparency releases.",
    found: "Not a consultant lobbyist: the Registrar found its messages to ministers state the collective view of the organisation, not a view on behalf of a member (a client). She said it would need to register if that changed.",
  },
];

// One investigation as a case file: who, when it ran (a bar on a short timeline), what it was about, and the finding pinned to the foot of the card.
function CaseFile({ c, i }) {
  const [ref, go] = useGo(0.3);
  const n = c.months.length;
  return (
    <li ref={ref} data-go={go} className="lrc" style={{ "--tc": c.color, "--i": i, "--n": n, "--a": c.from / n, "--b": c.to / n }}>
      <header>
        <span className="st-avatar" aria-hidden="true">{c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
        <h3>{c.name}</h3>
      </header>
      <div className="lrc-time">
        <div className="lrc-track" aria-hidden="true">
          {c.months.map((m, k) => <i key={m} style={{ "--k": k }} />)}
          <b />
        </div>
        <div className="lrc-months" aria-hidden="true">{c.months.map((m, k) => <span key={m} data-on={k >= c.from && k < c.to ? "1" : undefined}>{m}</span>)}</div>
        <p>{c.period}</p>
      </div>
      <section className="lrc-q"><h4>What the Registrar looked at</h4><p>{c.looked}</p></section>
      <section className="lrc-found">
        <span className="lrc-stamp"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.500" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>Cleared</span>
        <p>{c.found}</p>
      </section>
    </li>
  );
}


// This register itself doesn't say what a firm lobbies about or for whom
// — only that they're registered at all (see the intro paragraph below).
// Rather than guess at a specific focus for all 257 firms, many of which
// are small or boutique consultancies with no public track record this
// site can verify, this only tags the subset whose general practice area
// is genuinely, confidently public knowledge — a broad category (the kind
// of thing the firm's own website states), never a specific client or
// issue. The great majority of firms are deliberately left untagged
// rather than assigned a guessed specialism.
const LOBBYIST_FOCUS = {
  "APCO Worldwide Ltd": "Global public affairs & corporate communications",
  "Brunswick Group Advisory Ltd": "Financial & corporate communications",
  "Cavendish Consulting Limited": "General public affairs",
  "Charlotte Street Partners Limited": "Scotland-focused public affairs",
  "Chelgate Limited": "Corporate & public affairs",
  "Cicero Consulting Limited": "Financial & corporate public affairs",
  "CMS Cameron McKenna Nabarro Olswang LLP": "Law firm, regulatory & public policy",
  "Cooley (UK) LLP": "Law firm, technology & life sciences",
  "Covington & Burling LLP": "Law firm, regulatory & international trade",
  "Daniel J Edelman Limited": "Global PR & communications",
  "Deloitte LLP": "Big Four, tax, audit & policy advisory",
  "DLA Piper UK LLP": "Law firm, regulatory & public policy",
  "Ernst & Young LLP (EY)": "Big Four, tax, audit & policy advisory",
  "FGS Global (UK) Limited": "Financial & corporate communications",
  "Fleishman-Hillard Group Limited": "Global PR & public affairs",
  "Fragomen LLP": "Immigration law & policy",
  "FTI Consulting LLP": "Business advisory & strategic communications",
  "Grayling Communications Limited": "Global PR & public affairs",
  "Hanbury Strategy and Communications Limited": "General public affairs & polling",
  "Hanover Communications International Limited": "Corporate & public affairs",
  "Headland Consultancy Limited": "Financial & corporate communications",
  "Hume Brophy Communications (UK) Ltd": "EU & UK public affairs",
  "Incisive Health Ltd": "Health & life sciences policy",
  "Independent Automotive Aftermarket Federation": "Automotive aftermarket trade body",
  "iNHouse Communications Limited": "Health & life sciences PR",
  "KPMG LLP": "Big Four, tax, audit & policy advisory",
  "Kreab Limited": "Financial & corporate communications",
  "Lexington Communications Limited": "Financial & corporate communications",
  "MAP Patient Access Limited": "Pharmaceutical patient-access policy",
  "MHP Communications": "Corporate & public affairs",
  "Milltown Partners GBR Limited": "Technology & reputation advisory",
  "Mishcon de Reya LLP": "Law firm, regulatory & public policy",
  "Norton Rose Fulbright LLP": "Law firm, regulatory & public policy",
  "Pinsent Masons LLP": "Law firm, regulatory & public policy",
  "Policy Connect Limited": "Cross-party policy & research forum",
  "Portland PR Limited": "Corporate & public affairs",
  "Powerscourt Limited": "Financial & corporate communications",
  "PricewaterhouseCoopers LLP (PWC)": "Big Four, tax, audit & policy advisory",
  "Public First Limited": "Polling & public affairs",
  "Red Flag Consulting Limited": "Corporate & reputation advisory",
  "SEC Newgate UK Limited": "Corporate & public affairs",
  "Shoosmiths LLP": "Law firm, regulatory & public policy",
  "SME4Labour Limited": "Small-business advocacy (Labour-affiliated)",
  "Tavistock Communications Limited": "Financial & corporate communications",
  "Teneo Strategy Limited": "Corporate advisory & communications",
  "The Green Alliance Trust": "Environmental policy",
  "WPP Brands (UK) Limited": "Marketing, advertising & communications group",
};

function RegisterSearch() {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(24);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LOBBYISTS;
    return LOBBYISTS.filter((f) => f.name.toLowerCase().includes(q));
  }, [query]);
  return (
    <div>
      <p style={{ fontFamily: FONT_BODY, fontSize: 14, color: COLORS.inkSoft, lineHeight: 1.65, margin: "0 0 16px", maxWidth: TEXT_WIDTH }}>
        A copy of the official register, refreshed every week from the Registrar's own download. It shows who's registered, not who they lobbied for or when. Where a
        firm's general practice area is well-established public knowledge it is shown under the name: a broad category only, not a claim about a client or issue.
        Most firms are smaller consultancies this site can't confidently categorise, so they're left unlabelled rather than guessed at.
      </p>
      <div style={{ position: "relative", maxWidth: 440, marginBottom: 14 }}>
        <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: COLORS.inkSoft, display: "flex" }}><IconSearch size={16} /></span>
        <input
          value={query} onChange={(e) => { setQuery(e.target.value); setShown(24); }} placeholder="Search by firm name" aria-label="Search the register"
          style={{ width: "100%", boxSizing: "border-box", padding: "0 14px 0 40px", minHeight: 50, fontFamily: FONT_BODY, fontSize: 16, border: `1.5px solid ${COLORS.hairline}`, borderRadius: 14, background: COLORS.paperCard, color: COLORS.ink }}
        />
      </div>
      <div style={{ fontFamily: FONT_BODY, fontSize: 13.5, fontWeight: 600, color: COLORS.inkSoft, marginBottom: 12 }} aria-live="polite">
        {filtered.length === 0 ? "No matches." : filtered.length === LOBBYISTS.length ? `All ${LOBBYISTS.length} registered firms` : `${filtered.length} of ${LOBBYISTS.length} firms match`}
      </div>
      <ul className="st-firms">
        {filtered.slice(0, shown).map((firm, i) => {
          const focus = LOBBYIST_FOCUS[firm.name];
          return (
            <li key={firm.name} className="st-firm" data-known={focus ? "1" : "0"} style={{ "--k": i % 12 }}>
              <span className="st-firm-mono" aria-hidden="true">{firm.name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean).map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
              <div>
                <b>{firm.name}</b>
                <span>{focus ?? "Practice area not stated here"}</span>
                <small>On the register since {formatDate(firm.registeredSince)}</small>
              </div>
            </li>
          );
        })}
      </ul>
      {filtered.length > shown && <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}><button type="button" className="btn btn-secondary btn-lg" onClick={() => setShown((n) => n + 24)}>Show {Math.min(24, filtered.length - shown)} more of {filtered.length - shown} left</button></div>}
    </div>
  );
}

// The opening of the page: the register's numbers told in a sentence, not a row of boxes, and the registered firms' own names drifting past in two lines, so you can see
// how many there are before reading about what they are not required to say.
function RegisterLead() {
  const names = useMemo(() => {
    const step = Math.max(1, Math.floor(LOBBYISTS.length / 36));
    const picked = LOBBYISTS.filter((_, i) => i % step === 0).slice(0, 36).map((f) => f.name);
    return [picked.filter((_, i) => i % 2 === 0), picked.filter((_, i) => i % 2 === 1)];
  }, []);
  return (
    <section className="lr-lead" aria-label="The register in brief">
      <p className="lr-lead-text">
        Lobbying means being paid to persuade a minister on someone else's behalf. Since <b className="lr-hl">2014</b>, firms that do this have had to sign a public register, and <b className="lr-hl"><CountUp value={LOBBYISTS.length} /></b> are
        on it today. The Registrar has also looked into <b className="lr-hl">{CASES.length}</b> cases where other lobbying might have gone unregistered, and found no breach in any of them.
      </p>
      <div className="lr-ticker" aria-hidden="true">
        {names.map((row, r) => (
          <div key={r} className="lr-ticker-row" data-dir={r}>
            <div className="lr-ticker-track">{[...row, ...row].map((n, i) => <span key={`${n}-${i}`}>{n}</span>)}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function LobbyingRegister() {
  return (
    <div className="st" style={{ paddingTop: "clamp(20px, 5vw, 40px)" }}>
      <PageHeader
        icon={IconRegister}
        kicker="Transparency Gaps"
        title="The register of consultant lobbyists"
        subtitle="The UK's one statutory, public list of who is paid to lobby ministers on someone else's behalf. It is useful, but much narrower than most people assume."
        maxWidth={900}
      />

      <RegisterLead />

      <Why icon={IconRegister} colour="#5A7FA6">
        This register makes one narrow slice of professional persuasion visible, but most real-world lobbying, done in-house by a company's own staff, leaves no
        public trace at all. Knowing exactly what this register does and doesn't cover is the only way to read it without being misled by its silences.
      </Why>

      <Chapter n={1} title={<>What '<GlossaryTerm term="Lobbying">lobbying</GlossaryTerm>' actually means</>} colour="#5A7FA6" lede="Trying to persuade someone in government to make a particular decision, support a bill, change a regulation, award a contract.">
        <Show visual={<TwoRoutes firms={LOBBYISTS.length} />}>
          <p>
            It isn't inherently improper: charities, trade unions, patient groups and residents' associations all lobby government too, not only corporations. The
            concern isn't that persuasion happens. It's whether the public can see who's doing it, for whom, and why, so a minister's eventual decision can be judged
            with that context in mind.
          </p>
          <p>This particular register only captures one specific slice of that activity: the route through a consultancy.</p>
        </Show>
      </Chapter>

      <Chapter n={2} title="What has to be registered" colour="#3F7D5C" lede="One specific, narrow activity, and a legal duty only since 2014.">
        <Pull colour="#3F7D5C">
          A <strong>consultant lobbyist</strong>: a firm or individual paid by a client to lobby on their behalf, as opposed to lobbying for their own organisation, communicating <strong>directly and personally with a government minister or a department's permanent secretary</strong>. Every firm on the register files a quarterly return naming every client they lobbied for in that way, or confirms they had none.
        </Pull>
        <p className="st-note">The Transparency of Lobbying, Non-Party Campaigning and Trade Union Administration Act 2014 created this duty. A permanent secretary is the most senior civil servant in a department, who runs it day to day.</p>
      </Chapter>

      <Chapter n={3} title="Search the register yourself" colour="#5A7FA6" lede={<>Every one of the {LOBBYISTS.length} firms currently registered as a consultant lobbyist.</>}>
        <RegisterSearch />
      </Chapter>

      <Chapter n={4} title="The big gap: in-house lobbyists aren't covered at all" colour="#9C3B3B" lede="The rule only catches lobbying-for-hire.">
        <Show visual={<Iceberg firms={LOBBYISTS.length} />} caption="The size of the hidden part is only a picture of &quot;bigger and unknown&quot;, not a real figure.">
          <p>
            A company's own government-affairs team, lobbying ministers directly on their employer's behalf, isn't "consultant" lobbying at all, and doesn't have to
            register or disclose anything. In-house teams are estimated to account for a larger share of all lobbying activity than the consultancies that actually
            appear on this register.
          </p>
          <p>
            This isn't a settled question: a <GlossaryTerm term="Private Member's Bill">private member's bill</GlossaryTerm>, the Lobbying Transparency (In-house Lobbyists) Bill, was introduced
            in the House of Lords in 2026 specifically to close this gap. The government has so far resisted widening the register to cover it.
          </p>
        </Show>
      </Chapter>

      <Chapter n={5} title="The register in action: real recent investigations" colour="#E8741A" lede="The Registrar can and does open investigations into whether lobbying should have been registered and wasn't. Five recent examples: all ultimately cleared, which is itself informative about how narrow the legal definition is.">
        <ul className="lrc-grid">
          {CASES.map((c, i) => <CaseFile key={c.name} c={c} i={i} />)}
        </ul>
      </Chapter>

      <Chapter n={6} title="Where this leaves you as a reader" colour="#9C6B30" lede="Three things to take away.">
        <Cards items={[
          { icon: IconShield, colour: "#3F7D5C", title: "On the register is a real signal", text: "If a firm appears on this register, that's a genuine, useful signal. It's telling you a client paid someone specifically to approach the very top of government." },
          { icon: IconSearch, colour: "#9C3B3B", title: "Absent tells you nothing", text: "If a company isn't on it, that tells you nothing either way: the vast majority of real-world lobbying, done in-house or aimed at officials below permanent secretary level, simply never has to appear here." },
          { icon: IconGavel, colour: "#5A7FA6", title: "A snapshot, not a live feed", text: "The list above is a copy of the Registrar's own download, refreshed every week, so a firm that signs up or leaves can take several days to show here. For current, quarter-by-quarter client lists per firm, search the official register at registrarofconsultantlobbyists.org.uk." },
        ]} />
        <p className="st-note"><a href="https://registrarofconsultantlobbyists.org.uk/" target="_blank" rel="noreferrer" style={{ color: COLORS.ink, fontWeight: 600 }}>Open the official register</a></p>
      </Chapter>
    </div>
  );
}
