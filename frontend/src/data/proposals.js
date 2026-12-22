// The big proposals on the "In the news" page. Every line comes from the government's own announcement, read on the date in CHECKED; nothing is from a news report.
// Where each one has got to is NOT typed here: it is worked out from Parliament's list of bills and GOV.UK's list of consultations (lib/proposals.js), so it moves on by itself.
export const CHECKED = "22 December 2026";

export const PLAN = {
  name: "Hope for Britain",
  announced: "2026-12-17",
  government: "burnham", // the id in data/governments.js: once another government takes office the page says so by itself
  url: "https://www.gov.uk/government/news/prime-minister-launches-hope-for-britain-a-ten-year-plan-to-put-people-and-places-back-in-control",
};

// path "law": needs a new Act. "guidance": consulted on, then published. "policy": no Act promised; `due` is the last year the announced start could fall in.
// `bill` and `consultation` are what a title must say to count, and only a government bill updated since the announcement counts.
export const PROPOSALS = [
  {
    id: "senate", sector: "justice", path: "law", page: "lords", pageName: "The House of Lords now",
    title: "Replace the House of Lords with an elected Senate of the Nations and Regions",
    what: "A significantly smaller second chamber, drawn from the votes cast at the next general election. The government says the Commons would keep the last word.",
    when: "Legislation in this Parliament, with more detail to follow",
    bill: /\bsenate\b|house of lords \((abolition|replacement|reform)\)|(abolition|replacement) of the house of lords/i,
    consultation: /\bsenate\b|second chamber/i,
  },
  {
    id: "water", sector: "environment", path: "law", page: "water", pageName: "Water now",
    title: "Bring persistently failing water companies into mutual, not-for-profit or public ownership",
    what: "A mixed system of ownership in England, a new right for the water watchdog to challenge decisions on bills, and hard limits on company debt.",
    when: "By 2036",
    bill: /\bwater\b.*\b(ownership|companies|reform)\b|\bwater (reform|ownership)\b/i,
    consultation: /water (compan|ownership|reform|regulat)/i,
  },
  {
    id: "cpo", sector: "transport", path: "law", page: "housing", pageName: "Housing now",
    title: "Make it easier for councils to take over the worst private rented homes",
    what: "Reform and fast-track compulsory purchase where landlords keep refusing to bring homes up to standard.",
    when: "New legislation next year (2027)",
    bill: /compulsory purchase|\bhousing\b.*\bbill\b/i,
    consultation: /compulsory purchase/i,
  },
  {
    id: "homes", sector: "transport", path: "policy", due: 2036, page: "housing", pageName: "Housing now",
    title: "A £60 billion fund for social and council housing over ten years",
    what: "The existing £40 billion programme for social and affordable homes, plus more for council housing, with local leaders deciding where it goes.",
    when: "Over the next decade, with more detail in the new year",
    consultation: /council housing|social (and affordable )?hous/i,
  },
  {
    id: "rail", sector: "transport", path: "policy", due: 2027, page: "transport", pageName: "Transport now",
    title: "Cap some rail fares at 60p a mile",
    what: "The government says the cap will cut the cost of five million journeys a year.",
    when: "From next year (2027)",
    consultation: /rail fares?/i,
  },
  {
    id: "buses", sector: "transport", path: "policy", due: 2028, page: "transport", pageName: "Transport now",
    title: "Free bus travel for 16 and 17-year-olds in England",
    what: "Alongside bringing buses across England back under public control.",
    when: "From 2028",
    consultation: /free bus|bus (travel|fares|franchis)/i,
  },
  {
    id: "care", sector: "health", path: "policy", due: 2028, page: "care", pageName: "Social care now",
    title: "Support at home for people with frailty, as a first step to a National Care Service",
    what: "A £400 million package to help people at risk of going to hospital stay out of it. An independent commission on the future service reports next summer.",
    when: "From April 2028",
    consultation: /national care service|adult social care/i,
  },
  {
    id: "insurance", sector: "learning", path: "law", page: "welfare", pageName: "Benefits now",
    title: "Employment Insurance: a higher, time-limited payment for people who paid in and lose their job",
    what: "Those receiving it would have to take up support to find the next job. Funding and other details are still to come.",
    when: "A White Paper in spring 2027",
    bill: /employment insurance/i,
    consultation: /employment insurance|working[- ]age/i,
  },
  {
    id: "phones", sector: "learning", path: "guidance", page: "digital", pageName: "Online safety now",
    title: "Advise that primary-school children should not have smartphones",
    what: "New guidance to be consulted on, plus screen-use guidance for parents of all children.",
    when: "Screen-use guidance in January 2027",
    consultation: /smartphone|screen (use|time)|mobile phones? (for|and) children/i,
  },
  {
    id: "grid", sector: "environment", path: "policy", page: "energy", pageName: "Energy now",
    title: "Greater public control of energy, including a publicly owned “Great British Grid”",
    what: "Great British Grid would be a major owner of network assets, with Great British Energy owning and developing renewable projects.",
    when: "No start date given",
    consultation: /great british (grid|energy)/i,
  },
];
