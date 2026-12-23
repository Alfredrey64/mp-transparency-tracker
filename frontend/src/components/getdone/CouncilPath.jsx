/** @jsxImportSource react */
import { ExplainerBody } from "../story/ExplainerPage";
import Loading from "../Loading";
import { LoadFailedNote } from "../LoadFailedNote";
import GuideFinder from "../story/GuideFinder";
import ComplaintsLookup, { NationalSplit } from "../story/ComplaintsLookup";
import { useDataFile } from "../../lib/useDataFile";
import { councilComplaints } from "../../lib/dataFiles";
import { mostUpheld, slowestToComply, investigated } from "../../lib/complaintsView";

// "Complain about my council" on How to get something done: the route, then how councils in England fared when complaints about them reached the Local Government and Social Care Ombudsman. Built from data/councilComplaints.json, which
// scripts/build-council-complaints.mjs makes from the Ombudsman's yearly datasheets for every authority. It reports the Ombudsman's figures and its own warnings about
// how to read them; it does not judge any council.

const n = (v) => Number(v ?? 0).toLocaleString("en-GB");

function record(d) {
  const nat = d.national;
  const inv = investigated(nat);
  const upheldShare = inv ? Math.round((nat.upheld / inv) * 100) : 0;
  const most = mostUpheld(d, 10);
  const slow = slowestToComply(d, 10);
  const year = d.year.replace("-", " to 20");

  const look = {
    title: "Look up your council",
    lede: "Each council's figures from the Ombudsman, with the average for similar councils beside them. \u201CSimilar\u201D is the Ombudsman's own grouping of comparable authorities.",
    colour: "#7B5BD6",
    blocks: [{ node: <ComplaintsLookup data={d} /> }],
  };
  const chapters = [
    look,
    {
      title: `What happened to complaints in ${year}`,
      lede: `The Ombudsman decided ${n(nat.decided)} complaints and enquiries about ${n(nat.authorities)} authorities in England. Most were closed before a full investigation. ${n(inv)} were investigated in full, and ${n(nat.upheld)} of those were upheld: ${upheldShare} in every 100.`,
      colour: "#B3262E",
      blocks: [
        { node: <NationalSplit national={nat} /> },
        { facts: [
          { label: "Decided in the year", value: n(nat.decided), note: "Complaints and enquiries about every authority the Ombudsman covers." },
          { label: "Investigated in full", value: n(inv), note: "The rest were not valid, were sent back to the council, or were closed after first enquiries." },
          { label: "Upheld", value: `${upheldShare}%`, note: `${n(nat.upheld)} of the ${n(inv)} investigated: the Ombudsman found fault, or found the council had already offered a suitable remedy.` },
        ] },
        { note: "Only a small share of complaints reach a full investigation, so the share upheld describes the cases the Ombudsman chose to examine closely. It is not the share of all complaints to councils that were justified." },
      ],
    },
    {
      title: "How to read the figures fairly",
      lede: "A single number cannot say whether a council is good or bad at handling complaints. The Ombudsman gives its own warnings, and they apply to everything on this page.",
      colour: "#C88A1E",
      blocks: [
        { cards: [
          { title: "Bigger places have more", text: "The Ombudsman says a council serving a large population is likely to see more complaints reach it, and that the make-up of the community shapes the kind. That is why the page also shows figures per 100,000 residents.", colour: "#C88A1E" },
          { title: "A high number can be a good sign", text: "The Ombudsman says many complaints can mean a council that is good at telling people they can ask for an independent investigation, and that fewer complaints may reflect lower expectations rather than better services.", colour: "#2C7DA0" },
          { title: "Small numbers jump", text: "For a small council a handful of cases changes the percentage a lot. The lists below leave out councils with very few cases. Where the Ombudsman investigated none, there is no uphold rate at all.", colour: "#B3262E" },
        ] },
        { node: <p className="st-note">The Ombudsman's own guide: <a href={d.sources.page.replace("local-government-complaint-reviews", "interpreting-local-authority-statistics")} target="_blank" rel="noreferrer">interpreting our complaints data</a>.</p> },
      ],
    },
    {
      title: "Where the most complaints were upheld",
      lede: "Councils with the most upheld complaints for every 100,000 of their residents, with the average for similar councils for comparison. Councils with fewer than three upheld complaints are left out.",
      colour: "#B3262E",
      blocks: [
        { bars: { items: most.map((r) => ({ label: r.name, value: r.value, text: `${r.value} per 100,000 (similar: ${r.similar ?? "n/a"})`, colour: "#B3262E" })), max: Math.max(...most.map((r) => r.value)), note: "Upheld decisions per 100,000 residents. This is a measure of how often the Ombudsman found fault, not a ranking of councils." } },
      ],
    },
    {
      title: "Slowest to do what the Ombudsman recommended",
      lede: "When the Ombudsman upholds a complaint it recommends a remedy, such as an apology or a payment, with a deadline. These are the councils that most often missed those deadlines, among those with at least five outcomes recorded in the year.",
      colour: "#C88A1E",
      blocks: [
        { bars: { items: slow.map((r) => ({ label: r.name, value: r.value, text: `${r.value}% on time (${r.outcomes} cases)`, colour: "#C88A1E" })), max: 100, note: "Share of recommendations carried out by the Ombudsman's deadline. Every bar is out of 100." } },
        { note: "Missing a deadline is not the same as refusing to act: the Ombudsman separately records whether the council did, in the end, put things right." },
      ],
    },
  ];

  return chapters;
}

const ROUTE = {
  title: "Complain to the council, then the Ombudsman",
  lede: "Give the council the chance to put it right first. If that fails, the Local Government and Social Care Ombudsman looks at complaints about councils in England. It is independent of councils, free, and can recommend that a council puts things right where its fault caused harm.",
  colour: "#B45A3C",
  blocks: [
    { route: true, steps: [
      { title: "Complain to the council service", text: "Tell the service that did the thing. Say what happened and what you want." },
      { title: "Then the complaints officer", text: "If you are still unhappy, go to the council's complaints officer." },
      { title: "Then the Ombudsman", text: "You can ask the Local Government and Social Care Ombudsman to look at it. It is free." },
    ] },
    { facts: [
      { label: "Time limit", value: "12 months", note: "The Ombudsman cannot normally look at a complaint if more than 12 months have passed since you first knew about the problem." },
      { label: "If the council is slow", value: "16 weeks", note: "The Ombudsman also takes a complaint if the council has not replied in a reasonable time, which in most cases it thinks should be up to 16 weeks. Some complaints, such as in children's services, take longer." },
    ] },
    { note: "Council housing complaints go to the Housing Ombudsman instead. If you live in Scotland, Wales or Northern Ireland, a different ombudsman applies." },
  ],
};

export default function CouncilPath({ who, after, sources, checked }) {
  const { data, failed } = useDataFile(councilComplaints);
  const figures = data ? record(data) : [];
  return (
    <>
      <GuideFinder start={[0]} />
      {!data && (failed ? <LoadFailedNote item="the complaints figures" /> : <Loading />)}
      <ExplainerBody
        chapters={data ? [ROUTE, ...figures, who, after] : []}
        sources={data ? [
          ...sources,
          { label: "Local Government and Social Care Ombudsman: annual review of local government complaints", url: data.sources.page, note: `The ${data.year} datasheets: complaints decided, and remedy and compliance outcomes, for every authority.` },
          { label: "Ombudsman: interpreting our complaints data", url: data.sources.page.replace("local-government-complaint-reviews", "interpreting-local-authority-statistics"), note: "How the Ombudsman says its figures should and should not be used." },
        ] : undefined}
        checked={checked}
      />
    </>
  );
}
