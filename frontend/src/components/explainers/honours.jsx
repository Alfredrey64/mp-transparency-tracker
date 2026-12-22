/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import LordsChamber from "../LordsChamber";
import PeerRoutes from "../PeerRoutes";
import { IconPeerage } from "../newIcons";

const Tick = ({ colour }) => <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill={colour} /><path d="M14 25l7 7 13-15" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Cross = ({ colour }) => <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill={colour} /><path d="M16 16l16 16M32 16L16 32" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" /></svg>;

const LAW = [
  { title: "Giving money to a party", verdict: "Lawful", colour: "#2F6347", Mark: Tick, text: "Anyone allowed to donate may do so. Large gifts are published." },
  { title: "Being made a peer", verdict: "Lawful", colour: "#2F6347", Mark: Tick, text: "Including a person who has given money to a party." },
  { title: "Paying for the title", verdict: "A crime", colour: "#9C3B3B", Mark: Cross, text: "Giving or receiving money in connection with a title of honour: up to two years in prison, a fine, or both." },
];

const LINKS = [
  { href: "#/partyFinances", title: "Who gave to the parties", text: "Every donation above the reporting threshold is in the Electoral Commission’s register.", go: "Who funds the parties" },
  { href: "#/lords", title: "What peers have declared", text: "Peers register their financial interests, and Parliament publishes the register.", go: "The peers" },
  { href: "#/lordsVotes", title: "How they vote once there", text: "Which side each peer took, and how often they broke with their party.", go: "How peers vote" },
];

const PAGE = {
  icon: IconPeerage,
  look: "vivid",
  kicker: "The House of Lords",
  title: "Peerages and honours",
  subtitle: "Nobody is elected to the House of Lords. This page shows who sits there, how a person gets in, what the law says about buying a title, and where to look if you want to follow the money.",
  lead: <LordsChamber />,
  why: { colour: "#6E4B6E", text: "A peerage is a seat in Parliament for life, handed out by the Prime Minister and the party leaders. It is one of the few places in politics where patronage still decides who takes part in making laws." },
  chapters: [
    {
      title: "How a person becomes a peer",
      lede: "There are three ways in. Choose one to follow it.",
      colour: "#9E1B32",
      blocks: [{ node: <PeerRoutes /> }],
    },
    {
      title: "What the law says about buying a title",
      lede: "It has been a crime since 1925.",
      colour: "#9C3B3B",
      blocks: [
        { node: <ul className="hn-law">{LAW.map((l) => <li key={l.title} style={{ "--lc": l.colour }}><l.Mark colour={l.colour} /><h3>{l.title}</h3><b>{l.verdict}</b><p>{l.text}</p></li>)}</ul> },
        { text: ["The offence is a payment tied to the title. Showing that the two were linked is difficult, which is why open records of both donations and nominations matter. The law is the Honours (Prevention of Abuses) Act 1925."] },
      ],
    },
    {
      title: "Where to follow the money yourself",
      lede: "Three records, each on its own, and none that joins them up.",
      colour: "#3F7D5C",
      blocks: [
        { node: <div className="hn-links">{LINKS.map((l) => <a key={l.href} href={l.href}><b>{l.title}</b><span>{l.text}</span><em>{l.go}</em></a>)}</div> },
        { note: "This page does not say which peers gave money. A gift to a party and a peerage in the same year are not evidence of a link, and the register does not show why someone was chosen." },
      ],
    },
  ],
  sources: [
    { label: "UK Parliament members list: House of Lords", url: "https://members.parliament.uk/members/lords", note: "The members, their groups and gender, counted again every day from the Parliament Members API." },
    { label: "House of Lords (Hereditary Peers) Act 2026", url: "https://www.legislation.gov.uk/ukpga/2026/12/contents", note: "The Act that excluded the remaining hereditary peers." },
    { label: "GOV.UK: House of Lords Appointments Commission", url: "https://www.gov.uk/government/organisations/house-of-lords-appointments-commission", note: "What the Commission recommends and vets, and that it is advisory." },
    { label: "Honours (Prevention of Abuses) Act 1925", url: "https://www.legislation.gov.uk/ukpga/Geo5/15-16/72", note: "The offence and the two-year maximum penalty." },
  ],
  checked: "28 October 2026",
};

export default function Honours() {
  return <ExplainerPage {...PAGE} />;
}
