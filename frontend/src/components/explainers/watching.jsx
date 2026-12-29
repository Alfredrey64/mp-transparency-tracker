/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import CommonsPlayer from "../story/CommonsPlayer";
import CommonsNow from "../story/CommonsNow";
import { PmqsTurns, SittingWeek } from "../story/CommonsExtras";
import { IconWatch } from "../icons";

// Where the sittings can actually be watched, one card for each place.
const WATCH = [
  { name: "The Commons, live", text: "The Chamber as it sits, with earlier days to play back.", by: "Parliament TV", url: "https://parliamentlive.tv/Commons", colour: "#1F6E55", mark: <path d="M4 20h16M6 20V9l6-5 6 5v11M10 20v-5h4v5" /> },
  { name: "The Lords, live", text: "The second chamber, shown the same way.", by: "Parliament TV", url: "https://parliamentlive.tv/Lords", colour: "#9A3545", mark: <path d="M4 17h16l1-9-5 4-4-7-4 7-5-4 1 9ZM4 20h16" /> },
  { name: "What is on today", text: "Chambers and committees, with their start times.", by: "Parliament TV guide", url: "https://parliamentlive.tv/Guide", colour: "#2C5F9E", mark: <path d="M4 6h16v14H4zM4 10h16M9 3v5M15 3v5M8 14h3M8 17h8" /> },
  { name: "On television", text: "BBC Parliament, on a TV or on iPlayer.", by: "BBC iPlayer", url: "https://www.bbc.co.uk/iplayer/live/bbcparliament", colour: "#33415C", mark: <path d="M3 7h18v12H3zM8 3l4 4 4-4" /> },
  { name: "Clips afterwards", text: "Highlights, including Prime Minister’s Questions.", by: "UK Parliament on YouTube", url: "https://www.youtube.com/@UKParliament", colour: "#B5432F", mark: <path d="M3 8a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8Zm7 1v6l5-3-5-3Z" /> },
];

function WhereToWatch() {
  return (
    <div className="wp-watch">
      <ul>
        {WATCH.map((w) => (
          <li key={w.url} style={{ "--tc": w.colour }}>
            <a href={w.url} target="_blank" rel="noreferrer">
              <span className="wp-thumb" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{w.mark}</svg><i /></span>
              <b>{w.name}</b>
              <span>{w.text}</span>
              <em>{w.by}<span className="sr-only"> (opens in a new tab)</span></em>
            </a>
          </li>
        ))}
      </ul>
      <p><a href="#/thisWeek/ahead">See what is coming up in the next four weeks</a></p>
    </div>
  );
}

const PAGE = {
  narrow: true, // the width of the other tabs in its menu group
  look: "vivid",
  icon: IconWatch,
  kicker: "How it works",
  title: "Watching Parliament, decoded",
  subtitle: "Turned on the House of Commons and lost the thread? Pick what you just saw or heard, and watch it acted out with a plain explanation underneath.",
  lead: (
    <>
      <CommonsNow />
      <CommonsPlayer />
    </>
  ),
  chapters: [
    {
      title: "Prime Minister’s Questions, turn by turn",
      lede: "Half an hour every sitting Wednesday. Once you know the order, it is much easier to follow.",
      colour: "#9A3F55",
      blocks: [
        { node: <PmqsTurns /> },
        { text: ["Most MPs put down the same question about engagements. That is why, after the first one, the Speaker just calls a name and the MP stands up and asks about something else altogether.", "The Prime Minister does not know what the follow-ups will be, and is briefed by government departments on the subjects likely to come up."] },
      ],
    },
    {
      title: "When to switch on",
      lede: "The times the House of Commons normally sits, and when its main business stops. Days can run later, and the House does not sit during recesses.",
      colour: "#1F7A6E",
      blocks: [
        { node: <SittingWeek /> },
        { node: <WhereToWatch /> },
      ],
    },
  ],
  sources: [
    { label: "GOV.UK: Guide to Parliamentary Work", url: "https://www.gov.uk/government/publications/guide-to-parliamentary-work/guide-to-parliamentary-work-html", note: "The government’s own guide: sitting times, prayers, questions, Prime Minister’s Questions, urgent questions, points of order and the adjournment." },
    { label: "Institute for Government: Votes in the House of Commons", url: "https://www.instituteforgovernment.org.uk/explainer/votes-house-commons", note: "An independent charity. Voice votes, bells, lobbies, pass readers and tellers. Written in 2019, and it gives ten minutes for a first vote where others say eight." },
    { label: "Politics.co.uk: House of Commons sitting hours", url: "https://www.politics.co.uk/education/house-of-commons-sitting-hours/", note: "The Speaker’s procession, the Mace, prayers read by the Speaker’s Chaplain with MPs standing, and the adjournment debate." },
    { label: "Politics.co.uk: The House of Commons", url: "https://www.politics.co.uk/education/the-house-of-commons/", note: "A news site’s guide, not an official one. Where each side sits, how MPs address each other, and the call of “Order!”." },
    { label: "Politics.co.uk: Divisions", url: "https://www.politics.co.uk/education/divisions/", note: "How a vote is called and the result given." },
    { label: "Open University OpenLearn: The House of Commons", url: "https://www.open.edu/openlearn/society-politics-law/the-law-making-process-england-and-wales/content-section-3.1.1", note: "The seats in the Chamber and the red lines." },
    { label: "Hansard Society: The role and powers of the Speaker", url: "https://www.hansardsociety.org.uk/publications/guides/the-role-and-powers-of-the-speaker-of-the-house-of-commons", note: "An independent charity. Keeping order, naming and suspending, and the casting vote." },
    { label: "Hansard, Parliament’s official record", url: "https://hansard.parliament.uk/", note: "The real examples, picked by hand on 22 December 2026: what was said, cut short where marked with …, with our own note or added words in square brackets." },
    { label: "UK Parliament: Commons votes", url: "https://votes.parliament.uk/", note: "The real vote and its tellers." },
  ],
  checked: "22 December 2026",
};

export default function Watching() {
  return <ExplainerPage {...PAGE} />;
}
