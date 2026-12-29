// Fuller profiles of the owners behind the outlets on the In the news page. Written in this site's own words from the pages listed with each, read on the date in
// newsBios.js. Every entry is laid out the same way. Links to politics and findings are only what those pages state: a gap means none was found there, not that
// there is none. Kept by hand (scripts/hand-kept.mjs).

const wiki = (title) => ({ name: `Wikipedia: ${title.replace(/_/g, " ")}`, url: `https://en.wikipedia.org/wiki/${encodeURI(title)}` });

export default {
  charter: {
    facts: [["Began", "1922"], ["Based", "London"], ["What it is", "Public corporation"], ["Money from", "The licence fee"], ["Answers to", "Its board and Ofcom"]],
    story: [
      "Nobody can buy or sell the BBC. It exists because a Royal Charter says so, and the Charter sets out its purposes, how it is governed and that it must be independent.",
      "Most households that watch live television or use BBC iPlayer pay the licence fee. That money, not advertising or shareholders, funds most of its news.",
    ],
    politics: ["Ministers set the level of the licence fee, and the government of the day negotiates each new Charter. That gives politicians real influence over its money and future, though not over individual stories."],
    sources: [wiki("BBC"), wiki("BBC_News")],
  },
  c4corp: {
    facts: [["Founded", "1980"], ["What it is", "Publicly owned corporation"], ["Money from", "Mainly advertising"], ["Public funding", "None"]],
    story: [
      "Channel 4 belongs to the public but has to earn its own living. It sells advertising and receives no licence fee or grant.",
      "It became a statutory corporation, set up by Act of Parliament, in 1993. Its news programme is made for it by an outside company, ITN.",
    ],
    also: ["The E4, E4 Extra, More4, Film4 and 4seven channels", "A streaming service", "Film4 Productions, which makes films"],
    politics: ["Because the state owns it, a government can propose selling it. One plan to do so was cancelled in 2023."],
    sources: [wiki("Channel_Four_Television_Corporation"), wiki("Channel_4_News")],
  },
  stvgroup: {
    facts: [["On air since", "1957"], ["Based", "Glasgow"], ["What it is", "Company on the London stock market"], ["Chief executive", "Rufus Radcliffe"]],
    story: [
      "STV Group holds the Channel 3 broadcasting licences for central and northern Scotland, so it is the channel many Scottish viewers know as their version of ITV.",
      "Anyone can buy its shares. Besides broadcasting, it earns money from streaming and from making programmes for other channels.",
    ],
    also: ["The STV channel and STV Player", "A television production business"],
    sources: [wiki("STV_Group"), wiki("STV_News")],
  },
  comcast: {
    facts: [["Based", "Philadelphia, United States"], ["What it is", "Company on the US stock market"], ["Controlled by", "The Roberts family"], ["Bought Sky", "2018"]],
    story: [
      "Comcast is one of the biggest media and telecoms companies in the world. In the United States it is the largest home broadband provider and one of the largest cable television firms.",
      "It owns NBCUniversal, which makes films and television and runs theme parks. In 2018 it bought Sky, and with it Sky News.",
      "Its shares are traded publicly, but Brian Roberts, the founder’s son, holds about a third of the votes.",
    ],
    also: ["NBCUniversal and Universal film studios", "Sky in Britain and Europe", "Xfinity broadband, television and mobile in the United States", "Theme parks"],
    sources: [wiki("Comcast")],
  },
  marshall: {
    facts: [["Born", "1959, London"], ["Studied", "History and modern languages at Oxford; INSEAD business school"], ["Knighted", "2016, for education and charity"], ["Made his money", "Hedge fund Marshall Wace"], ["Also owns", "The Spectator and UnHerd"]],
    story: [
      "Sir Paul Marshall co-founded the hedge fund Marshall Wace in 1997. A hedge fund invests money for wealthy clients and institutions, and his became one of the largest in Europe.",
      "Since 2017 he has put money into news and comment: the website UnHerd, then GB News when it launched, then The Spectator, which he bought in 2024. GB News has lost money every year so far, and its owners have covered the losses.",
      "He is also a large charity donor, including £50 million to the London School of Economics.",
    ],
    politics: [
      "He was a member of and donor to the Liberal Democrats, and co-edited The Orange Book, a collection of essays by Lib Dems, in 2004.",
      "He left the party in 2015 over his support for Brexit, then donated to the Leave campaign and to the Conservative Party.",
    ],
    sources: [wiki("Paul_Marshall_(investor)")],
  },
  legatum: {
    facts: [["Founded", "2006"], ["Based", "Dubai"], ["Founder", "Christopher Chandler"], ["What it is", "Private investment firm"]],
    story: [
      "Legatum is a private firm that invests only the money of its own members, not money from the public. It does not sell shares on any stock market.",
      "It grew out of Sovereign, a firm Christopher Chandler ran with his brother, which invested in developing economies. It co-owns GB News, and GB News’s chairman is one of its partners.",
    ],
    politics: ["Its founder also funds the Legatum Institute, a think tank in London. A think tank studies policy and argues for ideas."],
    sources: [wiki("Legatum"), wiki("Christopher_Chandler_(businessman)"), wiki("GB_News")],
  },
  scott: {
    facts: [["Set up", "1936"], ["What it is", "A company with one purpose"], ["Pays dividends", "Never"], ["Chair", "Ole Jacob Sunde"]],
    story: [
      "The Scott Trust exists to keep The Guardian going and independent. It owns Guardian Media Group, which publishes the paper.",
      "It may not pay profits out to anyone, and its core purpose cannot be changed. It chooses the editor-in-chief, who has the final say on what is published, and its policy is not to interfere.",
    ],
    also: ["Guardian Media Group, which publishes The Guardian", "An endowment, a pot of investments that helps to pay for the journalism"],
    sources: [wiki("Scott_Trust_Limited")],
  },
  abuljadayel: {
    facts: [["What he is", "Investor with Saudi business links"], ["Bought in", "2017"], ["Holds", "About 30% of The Independent"]],
    story: [
      "He is a shareholder, not an editor: he owns part of the company behind The Independent and does not run its newsroom.",
      "Reports also say he has held 30% of the company above The Standard since 2018.",
    ],
    politics: ["The government asked for the investment to be examined on public interest grounds in 2019, because of the Saudi links. Ofcom found no sign that he had influenced what was published."],
    sources: [wiki("The_Independent"), wiki("The_Standard_(London_newspaper)")],
  },
  byamshaw: {
    facts: [["What he is", "British investor"], ["In newspapers since", "2009"], ["Also founded", "The Felix Project"]],
    story: [
      "Justin Byam Shaw has backed Evgeny Lebedev’s papers from the start, taking a minority stake when Lebedev bought the Evening Standard.",
      "In 2016 he founded The Felix Project, a charity that collects surplus food and takes it to people who need it, in memory of his son.",
    ],
    sources: [wiki("The_Independent"), wiki("The_Felix_Project")],
  },
  lebedev: {
    facts: [["Born", "1980, Moscow"], ["Moved to London", "Aged eight"], ["In newspapers since", "2009"], ["In the Lords", "Since 2020, crossbench"]],
    story: [
      "Lord Lebedev is the son of Alexander Lebedev, a Russian banker and former KGB officer. He grew up in London and holds British nationality.",
      "With his father he bought the Evening Standard in 2009 and The Independent in 2010. The Standard became free and later weekly, and The Independent stopped printing and moved online.",
    ],
    politics: ["He was made a life peer in 2020 on the nomination of Boris Johnson, then Prime Minister. The appointment was criticised. He sits as a crossbencher, meaning he belongs to no party."],
    sources: [wiki("Evgeny_Lebedev"), wiki("The_Independent")],
  },
  dmgt: {
    facts: [["Dates from", "1896"], ["Based", "Kensington, London"], ["What it is", "Private company"], ["Controlled by", "Viscount Rothermere"]],
    story: [
      "Daily Mail and General Trust, or DMGT, is the company the Harmsworth family has used to run its newspapers for more than a century. Despite the word Trust, it is an ordinary company.",
      "Its shares were on the stock market for 90 years. In 2021 Rothermere bought out the other shareholders, so it now answers to him.",
    ],
    also: ["The Daily Mail and Mail on Sunday, and the MailOnline website", "Metro", "The i Paper", "New Scientist magazine", "Businesses selling property information and running events"],
    record: ["The Daily Mail has paid damages for false claims in recent years, and in 2026 the publisher won a privacy case brought by Prince Harry and six others. The judge found they had not proved their allegations."],
    sources: [wiki("Daily_Mail_and_General_Trust"), wiki("Daily_Mail")],
  },
  reach: {
    facts: [["Dates from", "1903"], ["Based", "Canary Wharf, London"], ["What it is", "Company on the London stock market"], ["Chief executive", "Piers North"]],
    story: [
      "Reach is one of the largest news publishers in Britain. It was called Trinity Mirror until 2018, when it bought the Express and Star papers.",
      "It publishes titles that back different parties, and many local papers and websites. Money comes mainly from selling papers and advertising.",
    ],
    also: ["The Daily Mirror, Daily Express, Daily Star and OK! magazine", "The Manchester Evening News, Liverpool Echo and other local titles", "WalesOnline, BelfastLive and the Daily Record in Scotland"],
    record: [
      "In 2014 the company admitted that some of its journalists had hacked phones, and agreed to pay compensation.",
      "In December 2023 the High Court found that its Mirror titles had gathered information unlawfully, and awarded Prince Harry £140,600.",
    ],
    sources: [wiki("Reach_plc"), wiki("Prince_Harry,_Duke_of_Sussex")],
  },
  newscorp: {
    facts: [["Formed", "2013"], ["Based", "New York"], ["What it is", "Company on the US stock market"], ["Controlled by", "The Murdoch family"]],
    story: [
      "News Corp holds the publishing side of the business Rupert Murdoch built. It was split from the film and television side in 2013.",
      "His son Lachlan has been in charge since 2023. Its British arm, News UK, publishes The Sun and The Times.",
    ],
    also: ["The Sun, The Times and The Sunday Times", "The Wall Street Journal and the New York Post", "Newspapers in Australia", "The book publisher HarperCollins", "Property websites"],
    record: [
      "In 2011 a phone hacking scandal led the family’s British company to close the News of the World. A former editor of that paper was later jailed.",
      "In January 2025 its British publisher apologised to Prince Harry and paid to settle his claim.",
    ],
    sources: [wiki("News_Corp"), wiki("Rupert_Murdoch"), wiki("Prince_Harry,_Duke_of_Sussex")],
  },
  thg: {
    facts: [["Separated", "January 2025"], ["What it is", "Private company"], ["Bought City AM", "2023, as part of THG"]],
    story: [
      "THG Ingenuity is not mainly a media company. It runs the websites, warehouses and delivery systems that let other businesses sell online.",
      "City AM came with it when it was split from THG, the online beauty and nutrition retailer founded by Matt Moulding.",
    ],
    sources: [wiki("THG_plc"), wiki("City_A.M.")],
  },
  nikkei: {
    facts: [["First published", "1876"], ["Based", "Tokyo"], ["Owned by", "Its own employees"], ["Bought the FT", "2015"]],
    story: [
      "Nikkei publishes The Nikkei, the world’s largest business newspaper by circulation. Its staff own it, and Japanese law does not allow newspaper companies to list on the stock market.",
      "It bought the Financial Times from the British company Pearson in 2015.",
    ],
    also: ["The Nikkei newspaper", "The Financial Times", "Nikkei Asia, an English-language magazine"],
    sources: [wiki("Nikkei,_Inc.")],
  },
  concierge: {
    facts: [["Led by", "Malcolm Denmark"], ["Based", "London"], ["What it is", "Private company"], ["Bought National World", "2025, for £65 million"]],
    story: [
      "Media Concierge grew by selling printing, leaflet and advertising services to newspaper publishers, and then began buying newspapers itself.",
      "In 2025 it took full ownership of National World, which had more than 100 newspapers and websites around the United Kingdom.",
      "The company register records Callum Denmark, rather than Malcolm, as holding 75% or more of its top company.",
    ],
    also: ["The Scotsman", "The Yorkshire Post", "The News Letter in Belfast", "Iconic Newspapers, local papers in Ireland"],
    sources: [wiki("National_World"), wiki("News_Letter_(Belfast)")],
  },
  usatoday: {
    facts: [["Founded", "1923"], ["Based", "New York"], ["What it is", "Company on the US stock market"], ["Chief executive", "Mike Reed"]],
    story: [
      "This is the largest newspaper publisher in the United States by daily sales. It was called Gannett until 2025 and took the name of its best-known paper.",
      "In Britain it operates through Newsquest, which publishes many local and regional papers, including two Scottish dailies, The Herald and The National.",
    ],
    also: ["USA Today and hundreds of American local papers", "Newsquest in the United Kingdom, including The Herald and The National"],
    sources: [wiki("USA_Today_Co."), wiki("Newsquest")],
  },
  mediahuis: {
    facts: [["Formed", "2014"], ["Based", "Belgium"], ["What it is", "Private company"], ["Bought INM", "2019"]],
    story: [
      "Mediahuis is a Belgian publisher that has expanded across northern Europe. In 2019 it bought Independent News and Media in Ireland, the owner of the Belfast Telegraph.",
    ],
    also: ["Newspapers in Belgium, the Netherlands, Luxembourg and Germany", "Mediahuis Ireland, including the Irish Independent", "The Belfast Telegraph and Sunday Life"],
    sources: [wiki("Mediahuis_Ireland"), wiki("Belfast_Telegraph")],
  },
  totalpolitics: {
    facts: [["Formed", "December 2022"], ["Majority owner", "Lord Ashcroft"], ["Chief executive", "Mark Wallace"]],
    story: [
      "Total Politics Group brought together a set of news sites, magazines, events and training businesses bought from the company Merit Group with ones Lord Ashcroft already owned.",
    ],
    also: ["PoliticsHome", "ConservativeHome", "Biteback, a book publisher", "The House and Holyrood magazines, and political training and events"],
    politics: ["Its majority owner is a former deputy chairman of the Conservative Party, and ConservativeHome, in the same group, openly supports that party."],
    sources: [wiki("Total_Politics"), wiki("Michael_Ashcroft")],
  },
  ashcroft: {
    facts: [["Born", "1946, Chichester"], ["Nationality", "British and Belizean"], ["Made his money", "Buying and turning round companies"], ["In the Lords", "2000 to 2015"]],
    story: [
      "Lord Ashcroft started his own business in 1972 and made a fortune buying struggling companies, beginning with a cleaning firm he bought for £1.",
      "He is also known for publishing opinion polls and political books, and has owned or backed political websites and publishers.",
    ],
    politics: ["He was Conservative Party treasurer from 1998 to 2001 and later its deputy chairman. He sat as a Conservative peer from 2000 until he left the House of Lords in 2015.", "His tax residence was a subject of public controversy while he sat in the Lords."],
    sources: [wiki("Michael_Ashcroft")],
  },
  danson: {
    facts: [["What he is", "Data company founder"], ["Founded", "Datamonitor and GlobalData"], ["Bought the New Statesman", "2008 to 2009"]],
    story: [
      "Mike Danson built companies that sell research and data to other businesses. GlobalData is listed on the London stock market.",
      "His media titles are a separate interest. He owns the New Statesman and the trade news site Press Gazette.",
    ],
    also: ["GlobalData, a data and research company", "Press Gazette, which reports on the news industry"],
    sources: [wiki("New_Statesman"), wiki("GlobalData")],
  },
  bylinemedia: {
    facts: [["Run by", "Peter Jukes and Stephen Colegrave"], ["Paper launched", "2019"], ["Money from", "Subscribers"]],
    story: [
      "Byline began as a website where readers paid individual journalists for stories. Jukes and Colegrave took it over in 2016 and turned it into a monthly paper and website.",
    ],
    sources: [wiki("Byline_Times")],
  },
  staines: {
    facts: [["Born", "1967, London"], ["Citizenship", "British and Irish"], ["Started the site", "2004"]],
    story: [
      "Paul Staines worked in publicity and then finance before starting the Guido Fawkes blog, named after Guy Fawkes.",
      "The site is published by a company registered in Saint Kitts and Nevis in the Caribbean, which he has described as a shield against being sued.",
    ],
    politics: ["He describes himself as a libertarian, someone who wants a much smaller state. He was active in Conservative student politics in the 1980s."],
    sources: [wiki("Paul_Staines"), wiki("Guido_Fawkes")],
  },
};
