// Plain-English words for an entry on a career timeline: what the post, seat, party or committee was. Posts in government and opposition use the notes written
// for the "Who held which job" page; committees use Parliament's own statement where there is one, and otherwise say what that kind of committee does.
import { explainOffice } from "./officeExplainers";

const OTHER_POSTS = [
  [/^lord speaker/i, "Chairs the House of Lords. Peers elect them, and they give up party ties while they hold the job."],
  [/deputy speaker.*lords/i, "Takes the chair of the House of Lords when the Lord Speaker is away."],
  [/deputy speaker|first deputy chairman of ways and means|chairman of ways and means/i, "Chairs the Commons when the Speaker is away, keeps order, and does not take sides while doing it."],
  [/deputy chair(man)? of committees/i, "A peer who can be called on to chair the House of Lords while it goes through a bill in detail, and to chair its committees."],
  [/national executive/i, "Sat on the Labour Party's governing body, which oversees how the party is run."],
  [/^co-?deputy leader of the liberal democrat peers/i, "One of two deputies to the Liberal Democrats' leader in the House of Lords. A party job, not a government one."],
  [/^deputy leader(,| of the) .*(party|democrats)/i, "Second in charge of the party, standing in for its leader. A party job, not a government one."],
  [/^party (vice-)?chair|^vice-chair, .*(party|democrats)/i, "Helps run the party itself: its members, money, campaigns and elections. A party job, not a government one."],
  [/^convenor of the crossbench/i, "Chosen by the independent Crossbench peers to organise them and speak for them. Crossbenchers have no party, so the Convenor does not tell them how to vote."],
  [/^convenor of the lords spiritual/i, "The bishop who organises the work of the bishops who sit in the House of Lords."],
  [/^liberal democrat leader in the house of lords/i, "Led the Liberal Democrats in the House of Lords and was the party's main voice there."],
  [/^acting leader/i, "Led the party for a time, until it had chosen a new leader."],
  [/^leader and party president/i, "Led the party. A party job: it decides who speaks for the party and what it stands for."],
  [/^chair of labour peers/i, "Chaired the group where Labour's backbench peers meet, and spoke for them to the party's leaders."],
  [/^vice-president of the european commission/i, "A deputy to the President of the European Commission, the body that proposes European Union laws and sees that they are applied."],
  [/^european commissioner/i, "A member of the European Commission, the body that proposes European Union laws and sees that they are applied. Commissioners work for the EU as a whole, not for their own country."],
  [/^secretary general of nato/i, "Ran NATO, the military alliance of North American and European countries: chaired its meetings and spoke for it."],
  [/^father of the house/i, "The title for the MP with the longest unbroken service in the Commons. They take the chair while a new Speaker is elected."],
  [/parliamentary office of science and technology/i, "Helped oversee the office that briefs MPs and peers on science and technology."],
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

// For a committee with no written line yet (a new one), explain the Westminster words in its name or remit, so it is not left repeating its own title.
const JARGON = [
  [/common frameworks/i, "Common frameworks are agreements between the UK, Scottish, Welsh and Northern Irish governments on keeping rules consistent in areas EU law used to cover."],
  [/delegated powers/i, "Delegated powers are powers a bill gives ministers to write detailed rules later."],
  [/statutory instruments?|secondary legislation/i, "Secondary legislation is the detailed rules ministers make under an existing Act."],
  [/consolidation/i, "Consolidation means gathering several old laws on one subject into one new Act without changing what the law does."],
  [/windsor framework|protocol on ireland/i, "The Windsor Framework is the agreement with the EU on how trade rules work in Northern Ireland after Brexit."],
  [/national policy statement/i, "A national policy statement sets out the government's planning policy for major projects."],
  [/private bill|hybrid/i, "A private or hybrid bill affects particular people or places, who may object to it."],
  [/post-legislative|act \d{4}/i, "Committees like this check, some years later, whether a law is working as intended."],
];

export function committeeInShort(name, record) {
  const words = `${name} ${record?.purpose ?? ""}`;
  const terms = JARGON.filter(([re]) => re.test(words)).map(([, line]) => line);
  if (record?.bill || / bill\b/i.test(name)) terms.unshift(`It went through the ${record?.bill?.title ?? name.replace(/ (special public bill )?committee.*$/i, "")} in detail before Parliament decided on it.`);
  if (!terms.length) terms.push(`It looked into the subject in its name: ${name.replace(/ (select )?committee.*$/i, "")}.`);
  return terms.slice(0, 2).join(" ");
}

// What the department or subject in a post's title covers, so "Minister of State (Home Office)" says what that minister's days were about.
const SUBJECTS = [
  [/home office|home affairs/i, "immigration and borders, the police, crime and national security"],
  [/foreign|commonwealth/i, "the UK's relations with other countries"],
  [/international development/i, "overseas aid"],
  [/treasury|chancellor of the exchequer/i, "tax, public spending and the economy"],
  [/defence/i, "the armed forces"],
  [/justice|lord chancellor|constitutional affairs/i, "courts, prisons and the legal system"],
  [/health/i, "the NHS, social care and public health"],
  [/education|skills|schools|children/i, "schools, colleges, training and children's services"],
  [/work and pensions|social security|employment/i, "benefits, pensions and help into work"],
  [/environment|food|rural|agriculture|fisheries/i, "the environment, farming, food and the countryside"],
  [/transport/i, "roads, railways, aviation and shipping"],
  [/energy|climate|net zero/i, "energy supply and cutting greenhouse gas emissions"],
  [/business|enterprise|trade|industry/i, "businesses, industry and trade"],
  [/science|innovation|technology/i, "science, research and digital technology"],
  [/culture|media|sport|heritage|digital/i, "the arts, broadcasting, sport, heritage and tourism"],
  [/housing|communities|local government|levelling up|regions/i, "housing, planning and local councils"],
  [/northern ireland/i, "Northern Ireland"],
  [/scotland|scottish/i, "Scotland"],
  [/wales|welsh/i, "Wales"],
  [/cabinet office|duchy of lancaster/i, "running the centre of government and coordinating departments"],
  [/exiting the european union|brexit/i, "the UK's departure from the European Union"],
  [/women|equalit/i, "equality and discrimination law"],
  [/attorney|solicitor|advocate general/i, "legal advice to the government and oversight of prosecutors"],
];

export function postSubject(title) {
  const inside = [...String(title ?? "").matchAll(/\(([^()]*(?:\([^()]*\))?[^()]*)\)/g)].map((m) => m[1].trim());
  const words = inside.length ? inside.join(", ") : String(title ?? "");
  const covers = [...new Set(SUBJECTS.filter(([re]) => re.test(words)).map(([, what]) => what))].slice(0, 2);
  if (!covers.length) return null;
  return `The work in this post was about ${covers.join(", and ")}.`;
}
