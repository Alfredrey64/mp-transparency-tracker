// The words for the Next election day page that no data source supplies: how each nation votes for its councils, and anything unusual
// about a particular polling day. Checked against the official pages linked here; the weekly content check asks for a re-read when due.

export const NATION_RULES = {
  England: { mark: "cross", age: 18, id: true, how: "Put a cross by your choice. Where your ward elects more than one councillor, you get that many crosses." },
  Scotland: { mark: "numbers", age: 16, id: false, how: "Number the candidates in order: 1 for your first choice, 2 for your second, for as many as you like." },
  Wales: { mark: "cross", age: 16, id: false, how: "Usually a cross. A Welsh council can choose to have voters number the candidates instead, so check your ballot paper." },
  "Northern Ireland": { mark: "numbers", age: 18, id: true, how: "Number the candidates in order: 1 for your first choice, 2 for your second, for as many as you like." },
};

export const NI_GUIDE = "https://www.eoni.org.uk/voting/how-to-mark-your-ballot-paper/";

const REVIEW = "https://www.gov.uk/government/news/review-of-local-government-reorganisation-launched";
const TIMETABLE = "https://questions-statements.parliament.uk/written-statements/detail/2026-10-29/hcws432";

// Each note shows only while the page is about its own polling day, so nothing here can be left over afterwards.
export const DAY_NOTES = [
  { date: "2027-05-06", nation: "England", title: "Reorganisation has not cancelled this vote", text: "Many parts of England are due to get new, single councils. In the 20 areas still being decided, the May 2027 elections go ahead for today's councils. Votes for the new councils are due in May 2028.", href: TIMETABLE, source: "Government statement, 29 October 2026" },
  { date: "2027-05-06", nation: "England", title: "Surrey is different", text: "Two new councils, East Surrey and West Surrey, take over from the old county and district councils in April 2027.", href: REVIEW, source: "Government announcement, 7 September 2026" },
  { date: "2028-05-04", nation: "England", title: "New single councils too", text: "Votes for the new councils in the 20 areas being reorganised are due this day, before they take over in April 2029. They are not in the counts here until the council list includes them.", href: TIMETABLE, source: "Government statement, 29 October 2026" },
];
