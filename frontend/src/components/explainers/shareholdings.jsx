/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import Loading from "../Loading";
import { LoadFailedNote } from "../MpCards";
import HoldingsExplorer from "../story/HoldingsExplorer";
import { RuleGates, CompanyRace, SpreadColumns } from "../story/HoldingsArt";
import { HouseBoard, ReasonBoard, IndustryBoard, TopHolders } from "../story/HoldingsBoard";
import { IconEconomy } from "../icons";
import { useDataFile } from "../../lib/useDataFile";
import { shareholdings } from "../../lib/dataFiles";
import { expand, mostHeld, totals, kindCounts, spread, biggestPortfolios } from "../../lib/holdingsView";
import { industryBreakdown, OTHER } from "../../lib/companyIndustry";

// Shares and investments that MPs and peers declare. Each House keeps a register of members' financial interests, and each has a category for shareholdings, with its own threshold:
// the Commons register's category 7 (over 15% of a company, or other holdings worth over £70,000) and the Lords register's category 2 (a controlling interest, or a holding worth over
// £100,000, or private equity or a company bond worth over £100,000). The Commons wording is the Interests API's own field text; the Lords wording is the Guide to the Code of Conduct,
// its Category 2 section (read on 10 December 2026). Neither register publishes a value or a percentage, so this page shows none and says so. The data is data/shareholdings.json,
// rebuilt each day by fetch-shareholdings.js. The wording of the rules is hand-kept: if either House changes its Code, this page and the hand-kept list want a look.

const HEAD = {
  kicker: "Money",
  title: "Shares and investments",
  subtitle: "MPs and peers must declare the shares and investments they hold above a set size. This page puts both Houses' registers in one place, so you can look up a company, or a person.",
  icon: IconEconomy,
  look: "vivid",
  checked: "10 December 2026", // the two Houses' rules below are hand-written, so the weekly content check asks for them to be read again after 60 days
};

const sum = (m) => [...m.values()].reduce((x, y) => x + y, 0);
const n = (v) => Number(v ?? 0).toLocaleString("en-GB");
const dateLong = (iso) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

// Why each holding had to be declared, in each register's own words (the Commons threshold text is the Interests API's; the Lords sub-letters are the Guide to the Code's).
const COMMONS_WHY = [
  { key: "15", badge: "%", label: "Over 15% of the company", about: "A shareholding of more than 15% of a company's issued share capital.", colour: "#2C7DA0" },
  { key: "70", badge: "£", label: "Worth over £70,000", about: "Any other shareholding worth more than £70,000.", colour: "#6FB1FF" },
];
const LORDS_WHY = [
  { key: "a", badge: "a", label: "Controlling interest", about: "A shareholding that gives a controlling interest in a company.", colour: "#9C6B30" },
  { key: "b", badge: "b", label: "Worth over £100,000", about: "A shareholding worth more than £100,000 that is not controlling.", colour: "#E0A02B" },
  { key: "c", badge: "c", label: "Private equity", about: "A private equity investment worth more than £100,000, or more than 10% of the fund.", colour: "#B7791F" },
  { key: "d", badge: "d", label: "Company bond or debt", about: "A corporate debt security, such as a company bond, worth more than £100,000.", colour: "#D9B26B" },
];
const LORDS_RULES = [
  { letter: "a", text: "A shareholding that gives a controlling interest" },
  { letter: "b", text: "A shareholding worth more than £100,000, not controlling" },
  { letter: "c", text: "Private equity worth more than £100,000, or more than 10% of the fund" },
  { letter: "d", text: "A company bond or other debt worth more than £100,000" },
];
const reasons = (defs, counts) => defs.map((d) => ({ ...d, count: counts.get(d.key) ?? 0 })).filter((d) => d.count > 0);

function build(view, file) {
  const t = totals(view);
  const top = mostHeld(view, 12);
  const spreadOf = spread(view);
  const fewShare = spreadOf.members ? Math.round(((spreadOf.buckets[0].C + spreadOf.buckets[0].L + spreadOf.buckets[1].C + spreadOf.buckets[1].L) / spreadOf.members) * 100) : 0;
  const commonsWhy = reasons(COMMONS_WHY, kindCounts(view, "C"));
  const lordsWhy = reasons(LORDS_WHY, kindCounts(view, "L"));
  const industries = industryBreakdown(view);
  const sorted = industries.filter((e) => e.name !== OTHER);
  const sortedShare = industries.length ? Math.round((sorted.reduce((x, e) => x + e.companies, 0) / industries.reduce((x, e) => x + e.companies, 0)) * 100) : 0;
  const biggest = biggestPortfolios(view, 6);
  const commons = file.members?.C;
  const lords = file.members?.L;
  const chapters = [
    {
      title: "What the two registers require",
      lede: "Each House has its own rule for how big a holding has to be before it must be declared. The two rules are not the same, so a number for one House cannot be set against the other's.",
      colour: "#B7791F",
      blocks: [
        { node: <RuleGates lordsKinds={LORDS_RULES} /> },
        { cards: [
          { title: "MPs: the Commons register", text: "An MP must register a shareholding of more than 15% of a company's issued share capital, and any other shareholding worth more than £70,000. The register records which of the two applies to each entry. An MP may also have to declare a holding of a partner or dependent child.", colour: "#2C7DA0" },
          { title: "Peers: the Lords register", text: "A peer must register a shareholding that gives a controlling interest, or one that does not but is worth more than £100,000. They must also register private equity worth more than £100,000 or more than 10% of the fund, and a company bond or other debt worth more than £100,000. Holdings of a spouse, partner or dependent child count, as do share options and some trusts.", colour: "#7B5BD6" },
          { title: "What neither register shows", text: "The value of a holding, or the percentage of a company that is owned. The Lords Guide says these are not registrable, and the Commons register does not give them either. Holdings below a House's threshold are not declared, and in the Lords neither are government bonds (gilts) nor holdings in a blind trust. So no entry does not mean no shares.", colour: "#3F7D5C" },
        ] },
        { note: "A count on this page is a count of members who have declared a holding, never an amount of money. Holdings that the register marks as ended are left out of the counts here, and can be added back in the list below." },
      ],
    },
    {
      title: "Why each holding had to be declared",
      lede: "Every entry passed one of the registers' tests. This shows which, for the holdings declared today.",
      colour: "#B7791F",
      blocks: [
        { node: <ReasonBoard commons={commonsWhy} lords={lordsWhy} /> },
        { note: "Each count is a number of holdings, one for each line on the register, not members or amounts of money." },
      ],
    },
    {
      title: "Which industries the holdings are in",
      lede: sorted[0] ? `${sorted[0].name} has the most declared holdings today, ${n(sorted[0].holdings)} of them in ${n(sorted[0].companies)} companies. Press an industry to sort the list further down to it.` : "",
      colour: "#425073",
      blocks: [
        { node: <IndustryBoard industries={industries} /> },
        { note: `${sortedShare}% of companies are placed in an industry. The rest are left unsorted rather than guessed.` },
      ],
    },
    {
      title: "The companies most often declared",
      lede: `The twelve companies that the most members of either House currently declare. ${top[0] ? `${top[0].name} is declared by ${n(top[0].holders)}.` : ""}`,
      colour: "#2C7DA0",
      blocks: [
        { node: <CompanyRace items={top} people={view.people} /> },
        { note: "Spellings of one company are counted as one (Barclays and Barclays plc, for example). An entry is counted under the name the member gave it, so a long entry that describes a whole portfolio run by a manager counts once, as one line." },
      ],
    },
    {
      title: "How many holdings each member declares",
      lede: spreadOf.members ? `Of the ${n(spreadOf.members)} members who declare a holding today, ${fewShare}% declare one or two. The longest single list is ${n(spreadOf.longest)} holdings.` : "",
      colour: "#7B5BD6",
      blocks: [
        { node: <SpreadColumns buckets={spreadOf.buckets} /> },
        biggest.length > 0 && { node: <TopHolders items={biggest} /> },
        { note: "The cards show the members with the longest lists. A long list is not by itself a sign of anything: some entries are one fund, or one family's investment vehicles, split into many lines on the register." },
      ],
    },
    {
      title: "Look up a company or a person",
      lede: "Search the registers' entries by company or by name, narrow them to one House or party, and open a row to see who declares it and why it had to be declared.",
      colour: "#7B5BD6",
      blocks: [
        { node: <HoldingsExplorer file={file} /> },
        { note: `Read from the two registers on ${dateLong(file.fetchedAt)}. The site checks them again each day. A party filter shows the party each member sits with now.` },
      ],
    },
    {
      title: "Where this meets the rest of the site",
      lede: "Shares are one of several kinds of interest members must declare.",
      colour: "#9C6B30",
      blocks: [
        { text: [<>Every MP's and peer's own page now has a Shares and investments section, and the peers' pages list everything else on their register: paid work and directorships, property, sponsorship, gifts and trips.</>, <>For gifts, jobs, trips and donations declared by MPs, see <a href="#/list">Gifts, jobs and donations</a> and <a href="#/donors">Who funds MPs</a>. For the peers themselves, see <a href="#/lords">the House of Lords</a>, and for what MPs cost and earn, <a href="#/mpMoney">What MPs cost and earn</a>.</>] },
      ],
    },
  ];
  for (const c of chapters) c.blocks = c.blocks.filter(Boolean);
  return { chapters, t, commons, lords };
}

export default function Shareholdings() {
  const { data, failed } = useDataFile(shareholdings);
  if (!data) return <ExplainerPage {...HEAD} chapters={[]} lead={failed ? <LoadFailedNote item="the registers of shares and investments" /> : <Loading />} />;
  const view = expand(data);
  const { chapters, t, commons, lords } = build(view, data);
  return (
    <ExplainerPage
      {...HEAD}
      why={{ colour: "#B7791F", text: "MPs and peers vote on laws that affect companies and whole industries. The registers are how the public can see whether a member has a stake in one. Put together, they let you look a company up and see everyone who has declared it." }}
      lead={<HouseBoard commons={{ total: commons ?? 0, declaring: t.mps }} lords={{ total: lords ?? 0, declaring: t.peers }} holdings={{ current: t.current, ended: t.ended, companies: t.companies, mpRows: sum(kindCounts(view, "C")), peerRows: sum(kindCounts(view, "L")) }} />}
      chapters={chapters}
      sources={[
        { label: "Register of Members' Financial Interests (Commons), category 7: Shareholdings", url: "https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/parliamentary-commissioner-for-standards/registers-of-interests/register-of-members-financial-interests/", note: "The Commons register. The site reads its entries from the Interests API each day." },
        { label: "Register of Lords' Interests, category 2: Shareholdings etc.", url: "https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/register-of-lords-interests/", note: "The Lords register. Each peer's entries are read from Parliament's Members API each day." },
        { label: "Guide to the House of Lords Code of Conduct", url: "https://www.parliament.uk/mps-lords-and-offices/standards-and-financial-interests/house-of-lords-commissioner-for-standards-/code-of-conduct-for-the-house-of-lords/guide-to-the-code-of-conduct/", note: "What a peer must register under Category 2 and what is not registrable." },
        { label: "Interests API", url: "https://interests-api.parliament.uk/", note: "Parliament's own data on the Commons register, with the threshold that applies to each entry." },
      ]}
    />
  );
}
