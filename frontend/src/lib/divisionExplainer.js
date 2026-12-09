// Commons division titles are written for people who already know the
// procedure — "Health Bill: Report Stage: New Clause 142" — so this turns
// each one into what the vote actually was, and what saying Aye or No
// meant. It only classifies the *kind* of vote from the title's own wording;
// it never claims to know what a particular clause or amendment contained,
// because the title doesn't say. Anything it doesn't recognise gets a
// generic, honest explanation rather than a guess.

const clean = (t) => String(t ?? "").replace(/\s+/g, " ").trim();
const lower = (s) => s.toLowerCase();

function result(kind, plain, ayeMeans, noMeans, extra = {}) {
  return { kind, plain, ayeMeans, noMeans, ...extra };
}

// "Taxation (Energy and Vehicles) Bill Committee" -> stage "committee";
// "Public Office (Accountability) Bill Report Stage" -> "report".
function stageFrom(billPart, rest) {
  const s = lower(`${billPart} ${rest}`);
  if (/report stage/.test(s)) return "report";
  if (/\bcommittee\b/.test(s)) return "committee";
  return null;
}

const STAGE_TEXT = {
  report: "at Report Stage, when the whole House can still change the bill",
  committee: "at Committee Stage, the line-by-line examination of the bill",
};

// "Motion to disagree with Lords Amendment 2" asks the opposite question from "motion to agree", so Aye is only explained when the title says which was put.
function lordsStance(title) {
  const t = lower(title);
  // "Not to insist" turns the question round again, so it is left unexplained rather than guessed.
  if (/\bnot (to )?insist/.test(t)) return null;
  if (/amendments?\s*(\([a-z]+\)\s*)?(to|in lieu of) lords amendment|amendments? in lieu/.test(t) && !/disagree/.test(t)) return "alternative";
  if (/\bdisagree/.test(t)) return "disagree";
  if (/\bagree/.test(t)) return "agree";
  return null;
}

const LORDS_MEANS = {
  agree: ["Accepted the Lords' change.", "Rejected the Lords' change."],
  disagree: ["Rejected the Lords' change.", "Wanted to keep the Lords' change."],
  alternative: ["In favour of the different wording proposed in the Commons.", "Against that wording."],
};

function lordsChange(name, rest, subject) {
  const n = lower(rest).match(/lords amendments?\s*(\d+\w*)/)?.[1];
  const stance = lordsStance(rest);
  const change = n ? `Lords Amendment ${n}` : "a change the Lords made";
  const asked = {
    agree: `whether to accept ${change}`,
    disagree: `a motion to reject ${change}`,
    alternative: `different wording in response to ${change}`,
  }[stance] ?? `what to do about ${change}`;
  const [aye, no] = LORDS_MEANS[stance] ?? ["In favour of the motion put to the House about it.", "Against that motion."];
  return result(
    "lords-amendment",
    `The House of Lords changed the ${name}, and the Commons voted on ${asked}. If the two Houses disagree, the bill goes back and forth between them.`,
    aye,
    no,
    { ...subject, number: n ?? null, stance }
  );
}

// "Opposition Day Motion: Defence spending - Prime Minister's Amendment" and "Government Amendment to Opposition day debate on Welfare" are votes on the
// government's rewrite, so Aye is the opposite of backing the opposition.
const tidyTopic = (topic) =>
  topic
    .replace(/\s*[-–:]?\s*\(?(?:the )?(?:prime minister[’']?s|government[’']?s?) amendment(?: [^)]*)?\)?\s*$/i, "")
    .replace(/\s*[-–:]\s*(?:opposition )?(?:motion|amendment(?: \([a-z]+\))?)\s*$/i, "")
    .replace(/^(?:motion|debate)(?: on)?\s*[:\-–]?\s*/i, "")
    .trim();

function oppositionVote(title) {
  const government = title.match(/^(?:government|prime minister[’']?s) amendment (?:to|on) (?:the )?opposition day(?: debate| motion)?(?: on)?\s*[:\-–]?\s*(.*)$/i);
  const day = title.match(/^Opposition Day(?: debate| motion)?\s*[:\-–]?\s*(.*)$/i);
  if (!government && !day) return null;
  const rest = (government ?? day)[1].trim();
  const topic = tidyTopic(rest);
  const on = topic ? ` on “${topic}”` : "";
  if (government || /(prime minister[’']?s|government[’']?s?) amendment/i.test(rest)) {
    return result(
      "government-amendment",
      `A vote on the government's amendment to an opposition motion${on}. It replaces the opposition's wording with the government's own.`,
      "Supported the government's wording.",
      "Opposed the government's wording.",
      { topic }
    );
  }
  if (/\bamendment\b/i.test(rest)) {
    return result(
      "opposition-amendment",
      `A vote on a proposed change to the wording of an opposition motion${on}.`,
      "In favour of the change.",
      "Against the change.",
      { topic }
    );
  }
  return result(
    "opposition-day",
    `An Opposition Day debate${on}: on these days the opposition parties choose the topic. The vote was on their motion. It usually isn't legally binding, but it shows where MPs stand.`,
    "Supported the opposition's motion.",
    "Opposed the opposition's motion.",
    { topic }
  );
}

function billVote(billName, billPart, rest) {
  const r = lower(rest);
  const stage = stageFrom(billPart, rest);
  const where = stage ? ` ${STAGE_TEXT[stage]}` : "";
  const fromLords = /\[lords\]/i.test(billName);
  const name = billName.replace(/\s*\[Lords\]/i, "");
  const subject = { billName: name, fromLords, stage };

  if (/reasoned amendment/.test(r)) {
    return result(
      "reasoned-amendment",
      `An amendment proposed that the Commons should decline to give the ${name} a Second Reading, setting out reasons. If this had passed, the bill would effectively have been stopped there.`,
      "Supported stopping the bill at this stage.",
      "Rejected that, so the bill could carry on.",
      subject
    );
  }
  if (/^second reading/.test(r)) {
    return result(
      "second-reading",
      `The ${name}'s Second Reading: the first main debate, where MPs vote on whether the bill's overall idea should go any further.`,
      "In favour of the bill moving on to the next stage.",
      "Against, to stop it going any further.",
      subject
    );
  }
  if (/^third reading/.test(r)) {
    return result(
      "third-reading",
      `The ${name}'s Third Reading: the final Commons vote on the bill as it now stands, after all the changes.`,
      "In favour of the bill, as amended, passing this House.",
      "Against it passing.",
      subject
    );
  }
  if (/lords amendment/.test(r) || /consideration of lords/.test(r)) return lordsChange(name, rest, subject);
  const standPart = r.match(/\bclause\s*(\d+\w*)\s+(?:to\s+)?stand part/);
  if (standPart) {
    return result(
      "clause-stand-part",
      `A vote on whether Clause ${standPart[1]} should stay in the ${name}${where}.`,
      "In favour of keeping that section in the bill.",
      "Against keeping it.",
      { ...subject, number: standPart[1] }
    );
  }
  if (/carry-?over/.test(r)) {
    return result(
      "carry-over",
      `A vote on giving the ${name} more time. A bill held over from an earlier session of Parliament falls if it is not passed in time, and this motion extends that.`,
      "In favour of giving it more time.",
      "Against giving it more time.",
      subject
    );
  }
  const clause = r.match(/new clause\s*(\d+\w*)/);
  if (clause) {
    return result(
      "new-clause",
      `A vote on adding a new section (New Clause ${clause[1]}) to the ${name}${where}. The title doesn't say what the clause does: the bill's own page on bills.parliament.uk does.`,
      "In favour of adding it.",
      "Against adding it.",
      { ...subject, number: clause[1] }
    );
  }
  const schedule = r.match(/new schedule\s*(\d+\w*)/);
  if (schedule) {
    return result(
      "new-schedule",
      `A vote on adding a new schedule (a detailed annex, New Schedule ${schedule[1]}) to the ${name}${where}.`,
      "In favour of adding it.",
      "Against adding it.",
      { ...subject, number: schedule[1] }
    );
  }
  const amendment = r.match(/amendment\s*(\d+\w*)/);
  if (amendment) {
    return result(
      "amendment",
      `A vote on a proposed change (Amendment ${amendment[1]}) to the ${name}${where}. The title doesn't say what the change is: the bill's own page does.`,
      "In favour of making the change.",
      "Against making the change.",
      { ...subject, number: amendment[1] }
    );
  }
  if (/programme motion/.test(r)) {
    return result(
      "programme",
      `A vote on the timetable for debating the ${name}, setting how long each stage may take.`,
      "In favour of that timetable.",
      "Against that timetable.",
      subject
    );
  }
  if (/money resolution|ways and means/.test(r)) {
    return result(
      "money-resolution",
      `A vote authorising the spending or tax changes the ${name} involves. Without it, those parts of the bill can't go ahead.`,
      "In favour of authorising it.",
      "Against authorising it.",
      subject
    );
  }
  return result(
    "bill-other",
    `A recorded vote on the ${name}${where}. The title doesn't say which part of the bill this concerned.`,
    "In favour of the motion put to the House.",
    "Against the motion put to the House.",
    subject
  );
}

function classify(rawTitle) {
  const title = clean(rawTitle);
  if (!title) return null;
  const t = lower(title);

  if (/^closure motion/.test(t)) {
    return result(
      "closure",
      "A vote to end the current debate and go straight to the decision. It's used to stop a debate running on, and is a normal part of getting business through.",
      "In favour of ending the debate now.",
      "Against, wanted the debate to continue."
    );
  }

  const opposition = oppositionVote(title);
  if (opposition) return opposition;

  const budget = title.match(/^budget resolution[^:]*:\s*(.+)$/i);
  if (budget) {
    return result(
      "budget-resolution",
      `One of the votes that follow the Budget, on a single tax or charge: ${budget[1]}. It lets the change go ahead while the full tax bill is debated.`,
      "In favour of the measure.",
      "Against the measure.",
      { subject: budget[1] }
    );
  }

  const tenMinute = title.match(/^(.*?)\s*:\s*(?:10|ten)[- ]minute rule/i);
  if (tenMinute) {
    return result(
      "ten-minute-rule",
      `A vote on whether an MP may bring in a bill after a short speech for it, under the Ten Minute Rule: ${tenMinute[1]}. Winning does not make it law.`,
      "In favour of letting the bill be brought in.",
      "Against letting it be brought in.",
      { subject: tenMinute[1] }
    );
  }

  if (/\b(regulations|order|rules|scheme)\s+20\d\d\b/.test(t) || (/^draft /.test(t) && !/code of practice|^draft .*guidance/.test(t))) {
    const subject = title.replace(/^draft\s+/i, "").replace(/\s+20\d\d$/, "").trim();
    return result(
      "statutory-instrument",
      `A vote on whether to approve ${subject ? `the ${subject}` : "draft secondary legislation"}, detailed rules ministers made using powers an earlier Act gave them. This kind only takes effect if Parliament approves it.`,
      "Approved it.",
      "Voted against approving it.",
      { subject }
    );
  }

  if (/^draft .*code of practice/.test(t) || /^draft .*(guidance|code)\b/.test(t)) {
    return result(
      "draft-code",
      "A vote on whether to approve a draft official code of practice, formal guidance that ministers have laid before Parliament and that needs MPs' approval.",
      "Approved it.",
      "Voted against approving it."
    );
  }

  if (/^motion to sit in private|^sitting in private|^(motion for )?strangers/.test(t)) {
    return result(
      "private-sitting",
      "A vote on whether the Commons should sit in private, with the public and press excluded. It is rare, and used for sensitive matters.",
      "In favour of sitting in private.",
      "Against sitting in private."
    );
  }

  if (/^(motion for )?(the )?adjournment|^motion to adjourn/.test(t)) {
    return result(
      "adjournment",
      "A vote on whether to end the day's sitting, or to break for a recess. An adjournment debate is also how backbench MPs raise issues.",
      "In favour of adjourning.",
      "Against adjourning."
    );
  }

  if (/^humble address|^motion for an humble address/.test(t)) {
    return result(
      "humble-address",
      "A formal request to the King, which MPs sometimes use to try to make the government release official documents.",
      "In favour of making the request.",
      "Against making the request."
    );
  }

  if (/^business of the house|^business motion|^programme motion/.test(t)) {
    return result(
      "business",
      "A vote on how the House organises its time and business, for example when bills will be debated.",
      "In favour of the arrangements proposed.",
      "Against the arrangements proposed."
    );
  }

  if (/^(main |supplementary )?estimates?\b|^supply\b/.test(t)) {
    return result(
      "estimates",
      "A vote on a government department's spending plans for the year.",
      "In favour of those spending plans.",
      "Against those spending plans."
    );
  }

  const bill = title.match(/^(.*?\bBill(?:\s*\[Lords\])?)(?:\s*:\s*|\s+)?(.*)$/i);
  if (bill) return billVote(bill[1].trim(), bill[1].trim(), bill[2].trim());

  // Some titles leave the word "Bill" out: "Cyber Security and Resilience: Amendment (a) to Lords Amendment 33".
  const lordsOnly = title.match(/^([^:]+):\s*(.*lords amendment.*)$/i);
  if (lordsOnly) {
    const name = `${lordsOnly[1].trim()} Bill`;
    return lordsChange(name, lordsOnly[2], { billName: name, fromLords: false, stage: null });
  }

  const motion = title.match(/^(.*?)\s*\(motion\)(?:\s*:\s*amendment\s*\(([a-z]+)\))?$/i);
  if (motion) {
    const [, about, letter] = motion;
    return letter
      ? result("motion-amendment", `A vote on a proposed change (amendment ${letter}) to a motion: ${about}.`, "In favour of making the change.", "Against making the change.", { subject: about, number: letter })
      : result("motion", `A vote on a motion: ${about}. A motion is a proposal put to the House for it to agree or reject.`, "In favour of the motion.", "Against the motion.", { subject: about });
  }

  return result(
    "other",
    "A recorded vote (a “division”) in the House of Commons, where MPs walk through the Aye or No lobby to be counted. The title doesn't say what sort of motion it was.",
    "In favour of the motion put to the House.",
    "Against the motion put to the House."
  );
}

// "They voted Aye — in favour of…" for a specific MP's vote.
export function describeVote(explanation, votedAye) {
  if (!explanation || votedAye == null) return null;
  return votedAye ? explanation.ayeMeans : explanation.noMeans;
}

const STAGE_NAME = { report: "Report Stage", committee: "Committee Stage" };

// A short, approachable name for the vote — what it was, not its procedural
// label. "Proposed new section (clause 142) · Report Stage" instead of
// "Report Stage: New Clause 142".
function labelFor(e, title) {
  const n = e.number ? ` (${{ "new-clause": "clause", "new-schedule": "schedule", amendment: "amendment", "lords-amendment": "amendment" }[e.kind] ?? "no."} ${e.number})` : "";
  const stage = e.stage ? ` · ${STAGE_NAME[e.stage]}` : "";
  switch (e.kind) {
    case "second-reading": return "Second Reading: should the bill go ahead?";
    case "reasoned-amendment": return "Attempt to block the bill at Second Reading";
    case "third-reading": return "Final Commons vote on the bill";
    case "lords-amendment": return `Lords' change to the bill${n}`;
    case "new-clause": return `Proposed new section${n}${stage}`;
    case "new-schedule": return `Proposed new annex${n}${stage}`;
    case "amendment": return `Proposed change${n}${stage}`;
    case "programme": return "Timetable for debating the bill";
    case "money-resolution": return "Authorising the bill's spending";
    case "bill-other": return e.stage ? `Vote at ${STAGE_NAME[e.stage]}` : "Vote on the bill";
    case "closure": return "Vote to end a debate";
    case "opposition-day": return e.topic ? `Opposition Day debate: ${e.topic}` : "Opposition Day debate";
    case "government-amendment": return e.topic ? `Government's rewrite of an opposition motion: ${e.topic}` : "Government's rewrite of an opposition motion";
    case "opposition-amendment": return e.topic ? `Change to an opposition motion: ${e.topic}` : "Change to an opposition motion";
    case "budget-resolution": return `Budget measure: ${e.subject}`;
    case "ten-minute-rule": return `Permission to bring in a bill: ${e.subject}`;
    case "clause-stand-part": return `Keeping a section in the bill (clause ${e.number})`;
    case "carry-over": return "More time for the bill";
    case "motion": return `Motion: ${e.subject}`;
    case "motion-amendment": return `Change to a motion (${e.number}): ${e.subject}`;
    case "statutory-instrument": return e.subject ? `New rules: ${e.subject}` : "New rules (secondary legislation)";
    case "draft-code": return "Official code of practice";
    case "business": return "How the House organises its time";
    case "estimates": return "A department's spending plans";
    case "private-sitting": return "Vote to sit in private";
    case "adjournment": return "Vote to adjourn";
    case "humble-address": return "Formal request to the King";
    default: return title;
  }
}

export function explainDivision(rawTitle) {
  try {
    const e = classify(rawTitle);
    if (!e) return null;
    const title = clean(rawTitle);
    const label = labelFor(e, title);
    return { ...e, title, label, headline: e.billName ? `${e.billName}: ${label}` : label };
  } catch {
    return null; // the callers all have an everyday line for a vote they cannot classify
  }
}
