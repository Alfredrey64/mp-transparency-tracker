/** @jsxImportSource react */
import ExplainerPage from "../story/ExplainerPage";
import Loading from "../Loading";
import { LoadFailedNote } from "../MpCards";
import MinisterList from "../story/MinisterList";
import { IconCoin } from "../icons";
import { useDataFile } from "../../lib/useDataFile";
import { ministersInterests } from "../../lib/dataFiles";
import { countOf } from "../../lib/ministersView";
import { dateLong } from "../../lib/upcoming";

// The government's List of Ministers' Interests (data/ministersInterests.json, fetch-ministers-interests.js, read from GOV.UK each day). It is the one official record that says
// what a minister's spouse, partner or close family do, where the adviser judges it relevant. The page shows the list's own words and draws no conclusion from them.

const HEAD = {
  kicker: "Money and influence",
  title: "Ministers' interests",
  subtitle: "What each government minister has declared to the adviser on ministerial standards, including relevant interests of their spouse, partner or close family.",
  icon: IconCoin,
  look: "ledger",
};

function build(d) {
  return {
    chapters: [
      {
        title: "What ministers must declare",
        lede: "Ministers tell the government anything that might be thought to clash with their job. The Independent Adviser on Ministers' Interests decides what is relevant enough to publish.",
        colour: "#B7791F",
        blocks: [
          { cards: [
            { title: "Their own interests", text: "Money, property, investments, directorships and public appointments that could bear on their work as a minister.", colour: "#B7791F" },
            { title: "Roles and memberships", text: "Charities, organisations, trade unions, constituency bodies and earlier jobs.", colour: "#2C7DA0" },
            { title: "Family", text: "Relevant interests of a spouse, partner or close family member, such as who employs them or a company they own.", colour: "#6B5B95" },
          ] },
          { note: "This is not everything a minister or their family owns. Only what the adviser judges relevant is published, and no amounts are given. MPs also declare money and gifts in the Commons register, which is shown on each MP's page." },
        ],
      },
      {
        title: "Search every minister",
        lede: `${d.ministers.length} ministers are on the ${d.edition} list. Search for a name, a company or any word, or show only those with family interests.`,
        colour: "#6B5B95",
        blocks: [{ node: <MinisterList ministers={d.ministers} /> }],
      },
      {
        title: "Where this meets the rest of the site",
        lede: "The same people appear elsewhere, with other records.",
        colour: "#9C6B30",
        blocks: [
          { text: [<>See <a href="#/cabinet">the Cabinet</a> for who holds which job, <a href="#/ministerialMeetings">ministers' meetings</a> for who gets their time, <a href="#/shareholdings">shares and investments</a> for both Houses, and <a href="#/revolvingDoor">later jobs</a> for where ministers go next.</>] },
        ],
      },
    ],
  };
}

export default function MinistersInterests() {
  const { data, failed } = useDataFile(ministersInterests);
  if (!data) return <ExplainerPage {...HEAD} chapters={[]} lead={failed ? <LoadFailedNote item="the list of ministers' interests" /> : <Loading />} />;
  const counts = countOf(data.ministers);
  return (
    <ExplainerPage
      {...HEAD}
      tiles={[
        { label: "Ministers on the list", value: String(counts.ministers), colour: "#E3B04B", sub: `${data.edition} list` },
        { label: "With family interests", value: String(counts.withFamily), colour: "#B9A6FF", sub: "Ministers with a spouse, partner or relative's interest listed" },
        { label: "Family interests listed", value: String(counts.familyLines), colour: "#8FD1A8", sub: "Single lines about a spouse, partner or relative" },
      ]}
      why={{ colour: "#6B5B95", text: "A minister makes decisions that can help or harm a business. Knowing what they and their family have an interest in lets anyone check whether those decisions touch it." }}
      {...build(data)}
      sources={[
        { label: `List of Ministers' Interests, ${data.edition}`, url: data.url, note: `Published by the Cabinet Office and last updated ${dateLong(data.updated)}. The site reads it each day, so a new edition appears here without anyone editing the page.` },
      ]}
    />
  );
}
