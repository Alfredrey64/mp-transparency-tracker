// One real moment for each stage of "Watching Parliament, decoded", picked by hand from Hansard and the Commons votes record on 22 December 2026. They are fixed on purpose:
// each was chosen because it makes sense on its own, so a new one is only worth adding if it reads just as clearly.
//
//   about   what was going on, in a sentence
//   tag     words shown across the top of the picture, for a moment nobody says anything in
//   say     the bubbles for each stage of the moment (one list per beat in watchingMoments.js): `words` are what the record has, cut with … where shortened and never
//           changed (square brackets add what "it" or "this" meant); `note` is our own plain summary, drawn without quotation marks
//   lines   the fuller record shown under the picture

const H = "https://hansard.parliament.uk/Commons";

export const EXAMPLES = {
  room: {
    date: "2026-09-08", title: "Conflict in Sudan", url: `${H}/2026-09-08/debates/5751E328-65FF-4C7C-997D-CCC6B20417BE/conflict-in-sudan`,
    about: "An MP, speaking in Parliament’s second debating room, Westminster Hall, looked back on a day when the Chamber was full.",
    tag: "One MP, on a debate about Sudan: “The main Chamber was packed, and rightly so.”",
    lines: [{ who: "Naushabah Khan", words: "The main Chamber was packed, and rightly so, but I would argue that the crisis in Sudan requires the same attention." }],
  },
  prayers: {
    date: "2026-12-17", title: "The start of the sitting", url: `${H}/2026-12-17/debates/3436198B-291A-44BE-AA48-1EF1D997BA5C/house-of-commons`,
    about: "This is everything the official record says about the start of a day. What is said at prayers is not written down.",
    tag: "The record says only: “The House met at half-past Nine o’clock. Prayers.”",
    lines: [{ who: "The official record", words: "The House met at half-past Nine o’clock. Prayers. [Mr Speaker in the Chair]" }],
  },
  number: {
    date: "2026-12-17", title: "BBC Funding", url: `${H}/2026-12-17/debates/95216610-5693-4C40-BA7F-099DC0AFF696/bbc-funding`,
    about: "An MP had the first question on the list, about how changes to BBC funding would affect household bills.",
    say: [
      [{ as: "mp", words: "Number one!", note: "Printed question: will BBC changes hit household bills?" }],
      [{ as: "minister", words: "Yesterday, we set out our plans to reform the BBC’s funding model…" }],
      [{ as: "mp", words: "What does she expect the charge to be in five and 10 years’ time?" }],
    ],
    lines: [
      { who: "Charlie Dewhirst, the MP asking (printed question)", words: "What assessment she has made of the potential impact of changes to the BBC’s funding model on household finances." },
      { who: "Lisa Nandy, the minister", words: "Yesterday, we set out our plans to reform the BBC’s funding model and laid the White Paper on the future of the BBC before the House." },
      { who: "Charlie Dewhirst, following up", words: "What does she expect the charge to be in five and 10 years’ time?" },
    ],
  },
  bobbing: {
    date: "2026-06-17", title: "Steel Tariffs", url: `${H}/2026-06-17/debates/AC31C0C9-10D4-48FD-BB74-C8F1EDF6CE29/steel-tariffs`,
    about: "A Deputy Speaker explained to MPs why the jumping up matters.",
    say: [
      [],
      [{ as: "speaker", words: "I cannot read their minds." }],
      [{ as: "speaker", words: "If you are not continually bobbing, I do not know whether you… want to be called." }],
      [{ as: "speaker", words: "If you are not continually bobbing, I do not know whether you… want to be called." }],
      [],
    ],
    lines: [{ who: "Nusrat Ghani, Deputy Speaker", words: "Order. I am going to let colleagues in on a secret: I cannot read their minds. If you are not continually bobbing, I do not know whether you are uninterested or want to be called." }],
  },
  pmqs: {
    date: "2026-12-16", title: "Prime Minister’s Questions", url: `${H}/2026-12-16/debates/A248E49E-7FD7-4327-8362-22C1A86DC291/engagements`,
    about: "Deputies stood in that day: the Prime Minister was at a summit abroad, so the First Secretary of State answered, and the Opposition’s questions came from Alex Burghart.",
    say: [
      [{ as: "loto", words: "The Government have today announced a new tax to pay for the BBC." }],
      [{ as: "pm", words: "For the first time in its history, the licence fee will be cut." }],
      [{ as: "loto", words: "Does the right hon. Lady accept that this is a new tax on working people?" }],
      [{ as: "pm", words: "For millions of people, the licence fee will be cut…" }],
    ],
    lines: [
      { who: "Alex Burghart, for the Opposition", words: "The Government have today announced a new tax to pay for the BBC. Does the right hon. Lady accept that this is a new tax on working people?" },
      { who: "Louise Haigh, First Secretary of State", words: "I am delighted to confirm to the House today that for the first time in its history, the licence fee will be cut." },
    ],
  },
  urgent: {
    date: "2026-06-02", title: "Milburn Review: Interim Report", url: `${H}/2026-06-02/debates/B61DC3A1-2BE3-4526-BA1B-2E5DF0245489/milburn-review-interim-report`,
    about: "A report on young people out of work had just come out, and the Speaker agreed that a minister must answer for it that day.",
    say: [
      [{ as: "mp", words: "…to make a statement on the publication of the Milburn report on young people and work." }],
      [{ as: "minister", words: "Alan Milburn produced a powerful report on the crisis of opportunity facing young people." }],
      [{ as: "mp", words: "It is a shame that the Minister had to be dragged here." }],
    ],
    lines: [
      { who: "Helen Whately, asking the urgent question", words: "To ask the Secretary of State for Work and Pensions to make a statement on the publication of the Milburn report on young people and work." },
      { who: "Andrew Western, the minister", words: "Last week, Alan Milburn produced a powerful report on the crisis of opportunity facing young people." },
      { who: "Helen Whately", words: "I am grateful to you, Mr Speaker, for granting the urgent question. It is a shame that the Minister had to be dragged here." },
    ],
  },
  point: {
    date: "2026-12-07", title: "European Partnership Bill", url: `${H}/2026-12-07/debates/9AF1947C-4236-474A-92F9-EFA46145A4B4/european-partnership-bill`,
    about: "A minister had held up a document while speaking, and an MP asked whether that was allowed.",
    say: [
      [{ as: "mp", words: "Ministers and MPs cannot use props in the Chamber. Can you clarify that rule?", note: "A point of order" }],
      [{ as: "speaker", words: "…he might do well not to wave it around.", note: "About the minister’s document" }],
    ],
    lines: [
      { who: "Dr Kieran Mullan", words: "On a point of order, Madam Deputy Speaker. It is my understanding that Ministers and MPs cannot use props in the Chamber. Can you clarify that rule and the guidance?" },
      { who: "Caroline Nokes, Deputy Speaker", words: "The Minister did explain what the document he was holding was, but he might do well not to wave it around." },
    ],
  },
  friend: {
    date: "2026-12-16", title: "Prime Minister’s Questions", url: `${H}/2026-12-16/debates/A248E49E-7FD7-4327-8362-22C1A86DC291/engagements`,
    about: "The same minister on the same day: one phrase for an MP on her own side, another for one across the floor.",
    say: [
      [{ as: "mp", words: "My hon. Friend is absolutely right to raise this…", note: "To an MP in her own party" }],
      [{ as: "mp", words: "As the hon. Gentleman knows…", note: "To an MP in another party" }],
    ],
    lines: [
      { who: "Louise Haigh, to an MP in her own party, about waste dumps", words: "My hon. Friend is absolutely right to raise this important issue." },
      { who: "Louise Haigh, to Alex Burghart across the floor, about the BBC", words: "As the hon. Gentleman knows, the Culture Secretary will make a statement to the House shortly on the changes to the licence fee." },
    ],
  },
  order: {
    date: "2026-02-25", title: "Diego Garcia and British Indian Ocean Territory", url: `${H}/2026-02-25/debates/6975CC8C-AB6A-4305-912F-E1EDB65AE873/diego-garcia-and-british-indian-ocean-territory`,
    about: "When the Speaker stands, everyone else must sit. A minister had not.",
    say: [
      [],
      [{ as: "speaker", words: "Order. One of us is sitting down, Minister, and it is not going to be me." }],
    ],
    lines: [{ who: "The Speaker", words: "Order. One of us is sitting down, Minister, and it is not going to be me. An urgent question has been granted and other Members want to hear it." }],
  },
  voice: {
    date: "2026-12-17", title: "Christmas Adjournment", url: `${H}/2026-12-17/debates/DB1DA7DE-9004-473D-A749-AD930092CA50/christmas-adjournment`,
    about: "The last debate before Christmas ended with everyone content, so nobody was counted.",
    say: [
      [{ as: "govside", words: "Aye!" }, { as: "govside2", words: "Aye!" }],
      [{ as: "govside", words: "Aye!" }, { as: "govside2", words: "Aye!" }, { as: "oppside", words: "Aye!" }, { as: "oppside2", words: "Aye!" }],
      [{ as: "speaker", note: "Agreed by voice: no count needed" }],
    ],
    lines: [{ who: "The official record", words: "Question put and agreed to. Resolved, That this House has considered matters to be raised before the Christmas adjournment." }],
  },
  adjourn: {
    date: "2026-11-03", title: "Community Transport Services: Minibus Drivers", url: `${H}/2026-11-03/debates/D18CFED5-9F02-4C73-8B60-D61D31317043/community-transport-services-minibus-drivers`,
    about: "The half hour at the end of the day went to an MP worried that community groups cannot find people to drive their minibuses.",
    say: [
      [{ as: "speaker", words: "That this House do now adjourn." }],
      [{ as: "mp", words: "…now D1 minibus driving licences require an additional test.", note: "Why charities are short of drivers" }],
      [{ as: "minister", words: "…community transport can provide a real lifeline…", note: "The transport minister replies" }],
    ],
    lines: [
      { who: "The motion, moved by a government whip", words: "That this House do now adjourn." },
      { who: "Freddie van Mierlo", words: "In 1997, that changed, and now D1 minibus driving licences require an additional test." },
      { who: "Simon Lightwood, the transport minister, replying", words: "On a more serious note, community transport can provide a real lifeline, particularly for older and disabled people, those who are vulnerable or isolated and people living in rural areas where other public transport options are limited." },
    ],
  },
  result: {
    say: [[], [], [{ as: "teller", note: "324 for, 112 against" }], [{ as: "speaker", note: "MPs back the first stage of repairing Parliament" }]],
  },
};

// The vote shown for the three stages of a division.
export const DIVISION = {
  date: "2026-12-08", title: "Repairing the Palace of Westminster", url: "https://votes.parliament.uk/Votes/Commons/Division/2523",
  about: "MPs were asked whether to go ahead with the first stage of repairs to the Houses of Parliament, and to choose between two ways of doing the rest by the middle of 2030. They said yes.",
  short: "Repairing Parliament",
  ayes: 324, noes: 112, ayeTellers: ["Claire Hughes", "Laurence Turner"], noTellers: ["Caroline Johnson", "Matt Vickers"],
};
