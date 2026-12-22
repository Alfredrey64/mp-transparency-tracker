// Plain-English words for an entry on a career timeline: what the post, seat, party or committee was. Posts in government and opposition use the notes written
// for the "Who held which job" page; committees use Parliament's own statement where there is one, and otherwise say what that kind of committee does.
import { explainOffice } from "./officeExplainers";

const OTHER_POSTS = [
  [/^lord speaker/i, "Chairs the House of Lords. Peers elect them, and they give up party ties while they hold the job."],
  [/deputy speaker.*lords/i, "Takes the chair of the House of Lords when the Lord Speaker is away."],
  [/deputy speaker|first deputy chairman of ways and means|chairman of ways and means/i, "Chairs the Commons when the Speaker is away, keeps order, and does not take sides while doing it."],
  [/deputy chair(man)? of committees/i, "A peer who can be called on to chair the House of Lords while it goes through a bill in detail, and to chair its committees."],
  [/national executive/i, "Sat on the Labour Party's governing body, which oversees how the party is run."],
  [/^leader of the .*party/i, "Led the party. A party job: it decides who speaks for the party and what it stands for."],
  [/chair(man|woman)?\b.*party/i, "Helps run the party itself: its members, money, campaigns and elections. A party job, not a government one."],
];

export function explainPost(title, kind) {
  if (kind === "gov" || kind === "opp") return explainOffice(title, kind);
  const hit = OTHER_POSTS.find(([re]) => re.test(title ?? ""));
  return { what: hit ? hit[1] : "A post outside the government and the opposition front bench that Parliament records in its biography of members.", why: null };
}

export function explainParty(name) {
  if (/^non-affiliated/i.test(name)) return "Sat without belonging to a party, and without joining the Crossbench group either.";
  if (/^crossbench/i.test(name)) return "Sat with the Crossbench peers, who belong to no party and are not told how to vote.";
  if (/^independent/i.test(name)) return "Sat without belonging to a party.";
  if (/^bishops/i.test(name)) return "Sat as one of the Church of England bishops in the Lords.";
  return "Belonged to this party in Parliament. A party's members usually vote together, as its whips ask them to.";
}

export const PLACE = {
  lords: "A seat in the House of Lords. Peers look over and change bills, question ministers and sit on committees. Nobody votes them in.",
  commons: "A seat in the House of Commons, won at an election. MPs make laws, question ministers and speak for the people of one constituency.",
  seat: "Voters in this constituency elected them to speak for it in the House of Commons.",
  lost: "Stood for election in this constituency and did not win.",
};

// What this kind of committee does, from the types Parliament files it under.
export function committeeKind(name, record) {
  const types = (record?.types ?? []).join(" ");
  const out = [];
  if (/sub-?committee/i.test(name)) out.push(`A smaller group working under a larger committee${record?.parent ? `, the ${record.parent}` : ""}, on one part of its subject.`);
  else if (/public bill committee/i.test(types)) out.push("A temporary committee of MPs set up to go through one bill line by line and suggest changes. It ends when that work is done.");
  else if (/private\/hybrid|private bill|unopposed bill/i.test(types) || record?.bill?.type === 6) out.push("A committee on a private bill: one that changes the law for a particular organisation or place rather than for everyone. People the bill affects can put their objections to it.");
  else if (/special public bill/i.test(types)) out.push("A House of Lords committee that hears evidence on a bill and then goes through it in detail.");
  else if (/delegated legislation/i.test(types)) out.push("A committee of MPs that debates one set of rules made by ministers under an existing law.");
  else if (/^draft /i.test(name)) out.push("It looked at a bill while it was still a draft, before the government formally put it to Parliament.");
  else if (/domestic/i.test(types)) out.push("It looks after part of the running of Parliament itself.");
  else if (record?.category === "Select" || /investigative|departmental/i.test(types)) out.push("A small group of members who look into a subject, take evidence and report what they find.");
  else out.push("A committee of Parliament: a small group of members given one job to do on its behalf.");
  if (record?.house === "Joint") out.push("Members of both the Commons and the Lords sit on it.");
  return out.join(" ");
}
