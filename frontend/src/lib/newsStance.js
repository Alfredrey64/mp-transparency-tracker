// What a reader should know about each outlet before reading its headline: who must be impartial by law, and which party each newspaper backed at the last general
// election. Only things a source says are here; where none does, the label just says what kind of outlet it is. Read again after the next general election.

const PG = { name: "Press Gazette, 2024 election endorsements", url: "https://pressgazette.co.uk/publishers/nationals/general-election-2024-press-endorsements/" };
const OFCOM = { name: "Ofcom Broadcasting Code, Section 5: due impartiality", url: "https://www.ofcom.org.uk/tv-radio-and-on-demand/broadcast-standards/broadcast-code" };
const GBN = { name: "Wikipedia: GB News", url: "https://en.wikipedia.org/wiki/GB_News" };

const wikiOf = (title, page) => ({ name: `Wikipedia: ${title}`, url: `https://en.wikipedia.org/wiki/${page}` });

const ENDORSE = wikiOf("Endorsements in the 2024 United Kingdom general election", "Endorsements_in_the_2024_United_Kingdom_general_election");
const backed = (party, key) => ({ tag: `Backed ${party} in 2024`, party: key, note: `A newspaper, so free to take sides. It backed ${party === "Conservatives" ? "the Conservatives" : party} at the 2024 general election.`, sources: [PG] });
const broadcaster = (tag, note) => ({ tag, note, sources: [OFCOM] });

export const STANCE = {
  bbc: broadcaster("Public broadcaster", "Funded by the licence fee and required by law to be duly impartial. Ofcom can and does find it in breach."),
  sky: broadcaster("Broadcaster", "Owned by Comcast and required by law to be duly impartial."),
  gbnews: { tag: "Right-leaning", flag: true, note: "A broadcaster, so required by law to be duly impartial, but it is widely described as right-wing. Ofcom has found it in breach of the rules more than once, and some of those findings were later overturned in court.", sources: [GBN, OFCOM] },
  guardian: backed("Labour", "lab"),
  independent: backed("Labour", "lab"),
  mirror: backed("Labour", "lab"),
  express: backed("Conservatives", "con"),
  sun: backed("Labour", "lab"),
  standard: backed("Labour", "lab"),
  inews: { tag: "Backed no party", note: "A newspaper that has never supported a political party.", sources: [PG] },
  cityam: { tag: "Backed no party", note: "A business newspaper. In 2024 it backed no party, though it argued against the Conservatives.", sources: [PG] },
  scotsman: { tag: "Newspaper, Edinburgh", note: "A Scottish daily newspaper.", sources: [] },
  newsletter: { tag: "Newspaper, Belfast", note: "A Northern Irish daily newspaper.", sources: [] },
  c4: broadcaster("Broadcaster", "Publicly owned, paid for mainly by advertising, and required by law to be duly impartial."),
  stv: broadcaster("Broadcaster, Scotland", "A Scottish broadcaster, required by law to be duly impartial."),
  ft: backed("Labour", "lab"),
  herald: { tag: "Newspaper, Glasgow", note: "A Scottish daily newspaper.", sources: [] },
  national: { tag: "Backs independence", note: "A newspaper, so free to take sides. It openly supports Scottish independence.", sources: [wikiOf("The National (Scotland)", "The_National_(Scotland)")] },
  beltel: { tag: "Newspaper, Belfast", note: "A Northern Irish daily newspaper.", sources: [] },
  walesonline: { tag: "News site, Wales", note: "Covers Welsh news and politics.", sources: [] },
  conhome: { tag: "Supports Conservatives", flag: true, note: "A party-supporting website: independent of the Conservative Party, but on its side.", sources: [wikiOf("ConservativeHome", "ConservativeHome")] },
  libdemvoice: { tag: "Lib Dem members’ site", flag: true, note: "A blog run by Liberal Democrat members, so it writes from inside the party.", sources: [wikiOf("Liberal Democrat Voice", "Liberal_Democrat_Voice")] },
  guido: { tag: "Right-wing site", flag: true, note: "A political website written from the right, mixing news, comment and gossip.", sources: [wikiOf("Guido Fawkes", "Guido_Fawkes")] },
  novara: { tag: "Left-wing outlet", flag: true, note: "A media organisation that describes itself as left-wing.", sources: [wikiOf("Novara Media", "Novara_Media")] },
  politicshome: { tag: "Politics news site", note: "Reports mainly for people who work in and around Westminster.", sources: [] },
  politicscouk: { tag: "Politics news site", note: "An online politics news site.", sources: [] },
  fullfact: { tag: "Fact checker", note: "A charity that checks claims made in public life.", sources: [] },
  ifg: { tag: "Think tank", note: "A charity that researches how government works.", sources: [] },
  mail: { ...backed("Conservatives", "con"), sources: [ENDORSE] },
  record: backed("Labour", "lab"),
  metro: { tag: "Backed no party", note: "A free newspaper. Its front page on polling day in 2024 was neutral.", sources: [PG] },
  statesman: { ...backed("Labour", "lab"), note: "A magazine, so free to take sides. It backed Labour at the 2024 general election.", sources: [ENDORSE] },
  nationcymru: { tag: "News site, Wales", note: "A not-for-profit English-language news service for Wales.", sources: [] },
  byline: { tag: "Independent news site", note: "A paper and website that sets out to report what it says other papers miss.", sources: [wikiOf("Byline Times", "Byline_Times")] },
  conversation: { tag: "Written by academics", note: "Articles by academics, edited by journalists and published by a non-profit.", sources: [wikiOf("The Conversation (website)", "The_Conversation_(website)")] },
  lff: { tag: "Left-wing site", flag: true, note: "A news and comment site that describes itself as left-wing and progressive.", sources: [wikiOf("Left Foot Forward", "Left_Foot_Forward")] },
};
