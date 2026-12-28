// Who owns each outlet on the In the news page, in plain words, for the "Who owns the news" view and each outlet's box. Kept by hand (scripts/hand-kept.mjs).
// `about` says who or what the owner is, `who` who leads it, `find` is what the weekly check looks for beside "owner" on the outlet's source page (anywhere on it
// where `anywhere` is set). A person's photo comes from outletPeople.js by name; a company's logo is `logo` (public/outlets/owners) or an outlet's own `mark`.

const wiki = (title) => ({ name: `Wikipedia: ${title.replace(/_/g, " ")}`, url: `https://en.wikipedia.org/wiki/${encodeURI(title)}` });

export const OWNER_KINDS = {
  company: { label: "Companies", one: "Company", colour: "#2F80ED" },
  person: { label: "Individuals and groups of people", one: "Individual", colour: "#C2611C" },
  public: { label: "Publicly owned", one: "Publicly owned", colour: "#1F7A4D" },
  trust: { label: "Trusts, charities and non-profits", one: "Not run for owners’ profit", colour: "#7A5AF0" },
};

export const OWNERS = {
  charter: { line: "Public, paid for by the licence fee", name: "The public, under a Royal Charter", short: "Royal Charter", kind: "public", mark: "bbc", about: "No company or person owns the BBC. It is a public corporation set up by a Royal Charter, a formal document saying what it is for and how it is run. It is paid for by the licence fee.", source: wiki("BBC_News") },
  c4corp: { line: "Owned by the state, paid for by adverts", name: "Channel 4, publicly owned", short: "Channel 4", kind: "public", mark: "c4", about: "A company owned by the state that pays its own way, mainly from advertising, without public funding.", source: wiki("Channel_Four_Television_Corporation") },
  stvgroup: { line: "Glasgow broadcaster and programme maker", name: "STV Group", kind: "company", logo: "stvgroup", about: "A media company in Glasgow that broadcasts on Channel 3 in Scotland and also makes programmes.", who: [{ name: "Rufus Radcliffe", role: "Chief executive" }], source: wiki("STV_Group") },
  comcast: { line: "American broadband and TV giant", name: "Comcast", note: "American, through Sky Group", kind: "company", logo: "comcast", wide: true, find: "Comcast", about: "A very large American company selling broadband, television and phone services, which also owns the studio and broadcaster NBCUniversal. It owns Sky.", who: [{ name: "Brian L. Roberts", role: "Chairman and co-chief executive" }], source: wiki("Comcast") },
  marshall: { line: "British hedge fund manager", name: "Paul Marshall", note: "Also owns The Spectator and UnHerd", kind: "person", find: "Marshall", anywhere: true, about: "A British hedge fund manager, someone who invests other people’s money for a fee. He has become a large media owner, with The Spectator magazine and the UnHerd website as well as a stake in GB News.", source: wiki("Paul_Marshall_(investor)") },
  legatum: { line: "Investment firm based in Dubai", name: "Legatum", note: "Investment firm", kind: "company", logo: "legatum", find: "Legatum", anywhere: true, about: "A private investment firm based in Dubai, founded in 2006 by the New Zealand-born investor Christopher Chandler.", who: [{ name: "Christopher Chandler", role: "Founder and chairman" }], source: wiki("Legatum") },
  scott: { line: "Exists to keep The Guardian independent", name: "The Scott Trust", note: "Through Guardian Media Group", kind: "trust", logo: "gmg", find: "Scott Trust", anywhere: true, about: "Set up in 1936 to keep The Guardian independent, and now a company with that one purpose. It owns Guardian Media Group, which publishes the paper, and appoints its editor.", source: wiki("Scott_Trust_Limited") },
  abuljadayel: { line: "Investor with Saudi business links", name: "Sultan Muhammad Abuljadayel", short: "Abuljadayel", kind: "person", find: "Abuljadayel", anywhere: true, about: "An investor with business links to Saudi Arabia, who bought a 30% stake in The Independent in 2017.", source: wiki("The_Independent") },
  byamshaw: { line: "British investor, Lebedev’s partner", name: "Justin Byam Shaw", short: "Byam Shaw", kind: "person", find: "Byam Shaw", anywhere: true, about: "A British investor who has backed Evgeny Lebedev’s newspapers, joining him when he bought into the Evening Standard in 2009.", source: wiki("Evgeny_Lebedev") },
  lebedev: { line: "Russian-born businessman and peer", name: "Evgeny Lebedev", short: "Lebedev", kind: "person", find: "Lebedev", about: "A Russian-born British businessman who bought into the Evening Standard in 2009 and bought The Independent in 2010. He has sat in the House of Lords since 2020.", source: wiki("Evgeny_Lebedev") },
  dmgt: { line: "Viscount Rothermere’s media company", name: "Daily Mail and General Trust", short: "DMGT", note: "Behind the Mail, Metro and i", kind: "company", logo: "dmgt", wide: true, find: "DMG|Daily Mail and General", about: "A British media company that owns the Daily Mail, Metro and The i Paper. Despite its name it is a company, controlled by Viscount Rothermere, a great-grandson of one of the Mail’s founders.", who: [{ name: "Viscount Rothermere", role: "Chairman and controlling shareholder" }], source: wiki("Daily_Mail_and_General_Trust") },
  reach: { line: "One of Britain’s biggest publishers", name: "Reach plc", note: "Britain’s newspaper giant", kind: "company", logo: "reach", wide: true, find: "Reach", about: "One of Britain’s biggest news publishers, with shares traded on the stock market. It owns the Mirror, Express and Daily Star and many local titles. It was called Trinity Mirror until 2018.", who: [{ name: "Piers North", role: "Chief executive" }], source: wiki("Reach_plc") },
  newscorp: { line: "Rupert Murdoch’s media company", name: "News Corp", note: "Rupert Murdoch’s company", kind: "company", logo: "newscorp", wide: true, find: "News UK|News Corp", about: "An American media and publishing company built by Rupert Murdoch. Its British arm, News UK, publishes The Sun and The Times.", who: [{ name: "Lachlan Murdoch", role: "Chair" }, { name: "Rupert Murdoch", role: "Chairman emeritus" }], source: wiki("News_Corp") },
  thg: { line: "Technology and logistics business", name: "THG Ingenuity", kind: "company", logo: "thg", find: "THG", about: "A private technology and logistics business split from the online retailer THG in 2025. THG had bought City AM in 2023.", source: wiki("City_A.M.") },
  nikkei: { line: "Japanese business publisher", name: "Nikkei", note: "Japanese media company", kind: "company", logo: "nikkei", wide: true, find: "Nikkei", about: "A Japanese media company, owned by its own employees, which publishes Japan’s Nikkei business newspaper. It bought the Financial Times in 2015.", source: wiki("Nikkei,_Inc.") },
  concierge: { line: "Malcolm Denmark’s media group", name: "Media Concierge", note: "Through National World and Iconic Media", kind: "company", logo: "concierge", find: "Media Concierge|National World|Iconic", about: "A London-based group led by Malcolm Denmark. It took over the publisher National World in 2025, gaining The Scotsman and Belfast’s News Letter.", who: [{ name: "Malcolm Denmark", role: "Leads the group" }], source: wiki("News_Letter") },
  usatoday: { line: "America’s largest newspaper publisher", name: "USA Today Co.", note: "American, through Newsquest", kind: "company", logo: "usatoday", find: "USA Today|Newsquest|Gannett", about: "The largest newspaper publisher in the United States by daily sales, formerly called Gannett. Its British arm, Newsquest, publishes many local and regional papers.", who: [{ name: "Mike Reed", role: "Chairman and chief executive" }], source: wiki("USA_Today_Co.") },
  mediahuis: { line: "Belgian newspaper publisher", name: "Mediahuis", note: "Through Mediahuis Ireland", kind: "company", logo: "mediahuis", wide: true, find: "Mediahuis", about: "A newspaper publisher founded in Belgium in 2014, with titles in Belgium, the Netherlands, Ireland, Luxembourg and Germany.", source: wiki("Mediahuis") },
  senate: { line: "Publisher of politics.co.uk", name: "Senate Media", kind: "company", logo: "senate", find: "Senate Media", about: "The publisher of politics.co.uk.", source: wiki("Politics.co.uk") },
  totalpolitics: { line: "Political news and events company", name: "Total Politics Group", note: "Political Holdings Limited", kind: "company", logo: "totalpolitics", about: "A company that runs news sites, events and training about politics and government. It also has The House and Holyrood magazines.", source: { name: "PoliticsHome", url: "https://www.politicshome.com/" } },
  ashcroft: { line: "Businessman and former Tory deputy chairman", name: "Lord Ashcroft", kind: "person", about: "A British-Belizean businessman and pollster, a former deputy chairman of the Conservative Party and a former member of the House of Lords.", source: { name: "ConservativeHome: About", url: "https://conservativehome.com/about/" } },
  danson: { line: "Data company businessman", name: "Mike Danson", note: "Also owns Press Gazette", kind: "person", find: "Danson", anywhere: true, about: "A businessman who made his money in data companies, among them GlobalData. He bought the New Statesman in two halves in 2008 and 2009.", source: wiki("New_Statesman") },
  bylinemedia: { line: "Small company behind the paper", name: "Byline Media", kind: "company", logo: "byline", wide: true, find: "Byline Media", about: "A small company behind Byline Times, taken over in 2016 by Peter Jukes and Stephen Colegrave, who are also the paper’s executive editors.", who: [{ name: "Peter Jukes", role: "Co-owner and executive editor" }, { name: "Stephen Colegrave", role: "Co-owner and executive editor" }], source: wiki("Byline_Times") },
  lffboard: { line: "Paid for largely by its readers", name: "Its own board", kind: "trust", mark: "lff", about: "Left Foot Forward has been independent since 2020. Its board is chaired by Henry Tinsley, and it is paid for largely by its readers.", source: { name: "Left Foot Forward: About", url: "https://leftfootforward.org/about/" } },
  charity: { line: "Nobody takes a profit from it", name: "A registered charity", kind: "trust", about: "Nobody owns a charity or takes its profits. Trustees are responsible for it, and it must work for the purpose it was set up for." },
  nonprofit: { line: "Money raised goes back into the work", name: "Independent non-profit", kind: "trust", about: "No shareholders take a profit from it: the money it raises goes back into the work." },
  members: { line: "Lib Dem members, not the party", name: "Volunteer party members", kind: "person", mark: "libdemvoice", about: "Run by a group of volunteers who belong to the Liberal Democrats, not by the party itself.", source: wiki("Liberal_Democrat_Voice") },
  staines: { line: "Political blogger", name: "Paul Staines", kind: "person", find: "Staines", about: "A British-Irish political blogger who publishes the Guido Fawkes website.", source: wiki("Paul_Staines") },
};

// For each outlet, its owners and, where a source gave one, each one's share in per cent. In the order the picture draws them.
export const STAKES = {
  mirror: [["reach"]], express: [["reach"]], record: [["reach"]], walesonline: [["reach"]],
  independent: [["abuljadayel", 30], ["byamshaw", 26], ["lebedev", 41]],
  standard: [["lebedev", 63], ["dmgt", 24.9]],
  inews: [["dmgt"]], mail: [["dmgt"]], metro: [["dmgt"]],
  scotsman: [["concierge"]], newsletter: [["concierge"]],
  herald: [["usatoday"]], national: [["usatoday"]],
  sun: [["newscorp"]], sky: [["comcast"]], ft: [["nikkei"]], beltel: [["mediahuis"]], cityam: [["thg"]], politicscouk: [["senate"]], stv: [["stvgroup"]],
  statesman: [["danson"]], byline: [["bylinemedia"]], politicshome: [["totalpolitics"]], conhome: [["ashcroft"]],
  gbnews: [["marshall"], ["legatum"]],
  guido: [["staines"]], libdemvoice: [["members"]],
  bbc: [["charter"]], c4: [["c4corp"]],
  guardian: [["scott"]], fullfact: [["charity"]], ifg: [["charity"]], novara: [["nonprofit"]], nationcymru: [["nonprofit"]], conversation: [["nonprofit"]], lff: [["lffboard"]],
};

// every outlet an owner has a stake in, with the share where one was given
export const titlesOf = (id) => Object.entries(STAKES).flatMap(([key, list]) => list.filter(([owner]) => owner === id).map(([, share]) => ({ key, share })));
