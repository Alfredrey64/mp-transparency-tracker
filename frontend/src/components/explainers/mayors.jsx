/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import { IconMayor, IconPlanning } from "../newIcons";
import { IconCouncil, IconParliament, IconMeeting, IconGroup, IconCoin } from "../icons";
import { Diverge, Layers } from "../story/StateArt";
import { Figures } from "../story/Vivid";
import MayorMap from "../story/MayorMap";

const PAGE = {
  look: "ledger",
  icon: IconMayor,
  kicker: "Your area",
  title: "Mayors and regional authorities",
  subtitle: "Between your council and Parliament there is now a third layer in much of England: a regional authority, often led by a directly elected mayor. This page explains what the law says they are for and where to check whether your area has one.",
  lead: <>
    <Layers
      layers={[
        { title: "Parliament", text: "Passes the law and hands powers and funding to the area.", tag: "National", colour: "#5E4B8B", icon: IconParliament },
        { title: "The mayor and the regional authority", text: "A combined authority or combined county authority, led by a mayor you vote for.", tag: "Regional", colour: "#1F7A6E", icon: IconMayor, main: true },
        { title: "Your council", text: "Carries on running local services. Two or more councils set up the authority.", tag: "Local", colour: "#2C5F9E", icon: IconCouncil },
      ]}
      links={[{ down: "Powers and funding the government hands to the area" }, { down: "Set up by two or more councils", up: "The councils carry on" }]}
    />
    <Figures items={[
      { value: "9", label: "Areas of responsibility named in the 2026 Act", sub: "From transport to public safety and culture" },
      { value: "2026", label: "The law that sets them up", sub: "English Devolution and Community Empowerment Act" },
      { value: "8 days", label: "Time an MP who wins has to choose", sub: "Elected UK legislators can't hold a combined authority mayoralty" },
    ]} />
  </>,
  chapters: [
    {
      title: "Where the mayors are",
      lede: "The areas that have a directly elected regional mayor today.",
      colour: "#5E4B8B",
      blocks: [{ node: <MayorMap /> }],
    },
    {
      title: "What a strategic authority is",
      lede: "The 2026 Act gives the regional tier one name: strategic authorities.",
      colour: "#2C5F9E",
      blocks: [
        { text: [
          "A strategic authority is a single foundation strategic authority, a combined foundation strategic authority, or a mayoral strategic authority. Mayoral ones are the combined authorities and combined county authorities led by a mayor, and London's Greater London Authority.",
          "A combined authority is set up by two or more local councils. It does not replace them: the councils carry on, and the authority takes on powers and funding the government hands to the area.",
        ] },
        { chips: { items: [
          "Transport and local infrastructure",
          "Skills and employment support",
          "Housing and strategic planning",
          "Economic development and regeneration",
          "The environment and climate change",
          "Health, well-being and public service reform",
          "Public safety",
          "Culture",
          "Rural affairs and coastal communities",
        ], note: "The nine \"areas of competence\" listed in section 2 of the Act." } },

      ],
    },
    {
      title: "What a mayor can do",
      lede: "The mayor is the one person who answers for these areas, and the one you vote for.",
      colour: "#1F7A6E",
      blocks: [
        { node: <Diverge
          root={{ title: "The mayor", text: "The one person who answers for these areas, and the one you vote for", colour: "#1F7A6E", icon: IconMayor }}
          items={[
            { title: "Convene local partners", text: "A mayor has the power to call meetings of local partners, and a duty to work with other bodies in the area.", colour: "#2C5F9E", icon: IconMeeting },
            { title: "Appoint commissioners", text: "Mayors can appoint commissioners to lead on particular areas of work, with guidance on allowances for the roles.", colour: "#5E4B8B", icon: IconGroup },
            { title: "Planning of strategic importance", text: "The Act gives mayors a say on planning applications of potential strategic importance. That part was not in force when it became law, and the government was still consulting on how it should work in August 2026.", colour: "#A9701F", icon: IconPlanning },
            { title: "Money", text: "The Act includes powers over precepts, which are a charge added to the council tax bill, and over borrowing.", colour: "#9A3F55", icon: IconCoin },
          ]}
        /> },
        { note: "The Act also bans a member of any UK legislature, such as an MP, from being mayor of a combined authority, with a short period of grace of eight days for someone elected to both." },
      ],
    },
    {
      title: "London is the model",
      lede: "The Mayor of London has had these kinds of powers for longer than anyone.",
      colour: "#A9701F",
      blocks: [
        { text: ["London's Greater London Authority provides London-wide government, including special responsibility for police, fire, strategic planning and transport. The 32 London boroughs provide nearly all the other services in their areas."] },
        { text: [<>Outside London, the picture changes as new authorities are set up and new mayors are elected, so check the map above against your area: it follows a list checked daily, which can run behind a brand-new authority. The government's local government guidance and the Electoral Commission's election pages are the places to check which authority and mayor cover your area. To see who runs your council, use <a href="#/councils">your council</a>.</>] },
      ],
    },
  ],
  sources: [
    { label: "English Devolution and Community Empowerment Act 2026 (c. 23)", url: "https://www.legislation.gov.uk/ukpga/2026/23/contents", note: "The meaning of strategic authority (section 1), the nine areas (section 2), mayors' powers and the rule on legislators (section 17)." },
    { label: "GOV.UK: local government structure and elections", url: "https://www.gov.uk/guidance/local-government-structure-and-elections", note: "How combined authorities work, and the Greater London Authority's responsibilities. Its list of combined authorities was last updated in 2023." },
    { label: "Wikipedia: strategic authority mayors", url: "https://en.wikipedia.org/wiki/Strategic_authority_mayor", note: "The mayors’ names, parties and next elections on the map, collected daily. There is no official list in a form the site can collect." },
    { label: "ONS Open Geography: which councils are in each combined authority, and council boundaries (May 2025)", url: "https://geoportal.statistics.gov.uk/", note: "The areas drawn on the map." },
    { label: "GOV.UK: planning powers for mayors in England (consultation, August 2026)", url: "https://www.gov.uk/government/consultations/planning-powers-for-mayors-in-england" },
  ],
  checked: "26 December 2026",
};

export default function Mayors() {
  return <ExplainerPage {...PAGE} />;
}
