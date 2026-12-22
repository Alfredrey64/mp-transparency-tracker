// The moments on "Watching Parliament, decoded", in the order a sitting day runs. Each is what a viewer hears or sees, and what it means. The wording comes from the sources
// listed on the page (components/explainers/watching.jsx); nothing here is from memory. `beats` are the stages the picture acts out, once, when the moment is opened: each is
// { at: seconds after opening, say: [who, words] bubbles }. `hold` is how long "Play through the day" stays on it, long enough to read the text.

export const PARTS = [
  { key: "start", title: "The start of the day" },
  { key: "questions", title: "Questions" },
  { key: "debate", title: "Debate" },
  { key: "vote", title: "A vote" },
  { key: "end", title: "The end of the day" },
];

export const MOMENTS = [
  {
    key: "room", part: "start", label: "The room", heard: "Before anyone speaks", who: null, hold: 14,
    means: [
      "The government sits on the Speaker’s right and the opposition parties on the left. In this picture the Speaker faces you, so the government is on your left.",
      "There are 650 MPs but the room seats 427, so they cannot all sit down at once. The two red lines on the floor mark how far forward a front-bencher may stand.",
    ],
    beats: [{ at: 0 }],
  },
  {
    key: "prayers", part: "start", label: "Prayers", heard: "Nothing: the cameras are not on yet", who: null, hold: 16,
    means: [
      "The Speaker walks into the Chamber in a short procession behind the Serjeant at Arms, who carries the Mace and places it on the Table. The Mace shows that the House is sitting.",
      "The day then begins with three minutes of prayers, read by the Speaker’s Chaplain, with MPs standing to face the benches. Prayers are held in private and are not broadcast.",
    ],
    beats: [0, 0.3, 2, 3, 4.6, 8, 9.6, 10.05, 10.5, 10.95, 11.4, 11.85, 13].map((at) => ({ at })),
  },
  {
    key: "number", part: "questions", label: "“Number three!”", heard: "“Number three!”", who: "A backbencher", hold: 14,
    means: [
      "The day’s questions to ministers are already printed, so the MP does not read one out. They call out its number.",
      "The minister answers from the despatch box, and the same MP then asks one follow-up that was not printed in advance. It has to be on the same subject. Backbenchers speak from their own place; only front-benchers use the despatch boxes.",
    ],
    beats: [
      { at: 0.3, say: [["mp", "Number three!"]] },
      { at: 2.6, say: [["minister", "…the answer."]] },
      { at: 4.8, say: [["mp", "And a follow-up?"]] },
    ],
  },
  {
    key: "bobbing", part: "questions", label: "MPs keep jumping up", heard: "MPs pop up from their seats, then sit down again", who: null, hold: 11,
    means: [
      "Standing up is how an MP asks to speak. It is called bobbing, or catching the Speaker’s eye. Only the MPs who want to say something do it, so not everyone stands.",
      "The Speaker chooses who is called, and tries to take MPs from both sides of the House.",
    ],
    beats: [{ at: 0 }, { at: 0.6 }, { at: 2.6 }, { at: 3.6 }, { at: 5.4 }],
  },
  {
    key: "pmqs", part: "questions", label: "Prime Minister’s Questions", heard: "Two people facing each other, turn after turn", who: "Wednesdays, noon to 12.30", hold: 16,
    means: [
      "The first question is nearly always about the Prime Minister’s engagements for the day. That lets the MP follow up on any subject at all.",
      "The Leader of the Opposition then has six questions, and the leader of the third largest party has two. Other MPs are called in turn.",
    ],
    beats: [
      { at: 0.3, say: [["loto", "Question one of six"]] },
      { at: 2.4, say: [["pm", "…an answer."]] },
      { at: 4.4, say: [["loto", "Question two of six"]] },
      { at: 6.4, say: [["pm", "…another answer."]] },
    ],
  },
  {
    key: "urgent", part: "questions", label: "“Urgent question”", heard: "“Urgent question”", who: "An MP, after the usual questions", hold: 15,
    means: [
      "An MP has asked the Speaker to make a minister come and explain something that cannot wait, and the Speaker has agreed that morning. The Speaker does not have to say why some are refused.",
      "The minister has three minutes and the questioner two. Others then join in, usually for 30 to 60 minutes. Ministers’ own statements follow.",
    ],
    beats: [
      { at: 0.3, say: [["mp", "Urgent question!"]] },
      { at: 2.6, say: [["minister", "3 minutes to answer"]] },
      { at: 5, say: [["mp", "2 minutes to reply"]] },
    ],
  },
  {
    key: "point", part: "debate", label: "“Point of order”", heard: "“Point of order!”", who: "An MP, to the Speaker", hold: 11,
    means: [
      "The MP is asking the Speaker to rule on how the House is being run, for instance whether a rule has been broken. The Speaker decides.",
      "You will most often hear these after questions and statements.",
    ],
    beats: [{ at: 0.3, say: [["mp", "Point of order!"]] }, { at: 2.8, say: [["speaker", "I’ll rule on that."]] }],
  },
  {
    key: "friend", part: "debate", label: "“My honourable friend”", heard: "“My honourable friend…”", who: "Any MP", hold: 17,
    means: [
      "MPs must not use each other’s names, and they speak to the Speaker rather than to each other. If someone says “you”, they mean the Speaker.",
      "“My honourable friend” is someone in the same party. “The honourable member for …”, followed by a place, is anyone else. “Right honourable” marks a member of the Privy Council, a group that includes cabinet ministers.",
    ],
    beats: [
      { at: 0.3, say: [["mp", "My honourable friend…"]] },
      { at: 3.6, say: [["mp", "The honourable member for Anytown…"]] },
    ],
  },
  {
    key: "order", part: "debate", label: "“Order! Order!”", heard: "“Order! Order!”", who: "The Speaker", hold: 14,
    means: [
      "The Speaker is calling for quiet, or stopping someone who has broken a rule. The Speaker runs the debate, takes no side in it and votes only to break a tie.",
      "For serious disorder the Speaker can order an MP to stop speaking, or name them, which can lead to suspension.",
    ],
    beats: [{ at: 0 }, { at: 2.2, say: [["speaker", "Order! Order!"]] }],
  },
  {
    key: "voice", part: "vote", label: "“Aye!” “No!”", heard: "“Aye!” “No!” “The ayes have it.”", who: "Both sides, then the Speaker", hold: 13,
    means: [
      "The Speaker asks the House to decide, and MPs shout. Aye means yes.",
      "If one side is clearly louder, the Speaker says that side has it and nothing is counted. This is voting “on the voices”.",
    ],
    beats: [
      { at: 0.3, say: [["govside", "Aye!"], ["govside2", "Aye!"]] },
      { at: 1.5, say: [["govside", "Aye!"], ["oppside", "No!"], ["govside2", "Aye!"], ["oppside2", "No!"]] },
      { at: 3.6, say: [["speaker", "The ayes have it."]] },
    ],
  },
  {
    key: "bells", part: "vote", label: "A count is called", heard: "“Clear the lobby!” and bells", who: "The Speaker", hold: 14,
    means: [
      "The shouting has been challenged, so MPs will be counted. This is called a division. The lobbies the Speaker means are the two corridors beside the Chamber, where MPs are about to vote.",
      "Bells ring across the parliamentary buildings so that MPs elsewhere know to come. Two minutes later the Speaker puts the question again, and if it is still opposed, names four tellers to count.",
    ],
    beats: [{ at: 0 }],
  },
  {
    key: "lobbies", part: "vote", label: "Voting happens", heard: "The Chamber empties: MPs have gone to vote", who: null, hold: 16,
    means: [
      "MPs vote by leaving the Chamber through the aye lobby, on the Speaker’s right, or the no lobby on the other side. A pass reader records each name, and the tellers, usually whips, count them out.",
      "The doors are locked after about eight to ten minutes, and anyone too late does not vote. Walking through both lobbies is usually understood as abstaining.",
    ],
    beats: [{ at: 0 }],
  },
  {
    key: "result", part: "vote", label: "The result is read out", heard: "“So the ayes have it!”", who: "After the tellers read out the numbers", hold: 13,
    means: [
      "The four tellers line up facing the Speaker, and one from the winning side reads out the numbers. The Speaker then reads them again.",
      "The tellers for the winning side stand on the Speaker’s left, on your right in this picture. So you can tell who won before a single number is read.",
    ],
    beats: [{ at: 0 }, { at: 1.6 }, { at: 3.4, say: [["teller", "Ayes 312, Noes 240."]] }, { at: 6.4, say: [["speaker", "So the ayes have it!"]] }],
  },
  {
    key: "adjourn", part: "end", label: "“Do now adjourn”", heard: "“That this House do now adjourn.”", who: "The last half hour", hold: 13,
    means: [
      "This sounds like home time, but it starts one more debate: half an hour on any subject a backbencher has chosen, with a minister to reply.",
      "Main business stops at 10pm on Monday, 7pm on Tuesday and Wednesday and 5pm on Thursday, unless the House has agreed to carry on.",
    ],
    beats: [{ at: 0.3, say: [["speaker", "That this House do now adjourn."]] }, { at: 3, say: [["mp", "A matter I want to raise…"]] }, { at: 6.2, say: [["minister", "…the minister’s reply."]] }],
  },
];
