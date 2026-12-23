// What a treaty is for, in everyday words. Parliament and GOV.UK give only the legal title, so the common kinds are read from the words in it (which also covers
// treaties laid after this was written), and the one-off ones are written by hand in data/plainTreaties.json. A treaty that matches neither is left with its title alone.
import BY_ID from "../data/plainTreaties.json";

// The country or body on the other side, when the title names one plainly.
export function otherSide(title) {
  if (/United States of America/.test(title)) return "the United States";
  if (/Hellenic Republic/.test(title)) return "Greece";
  const m = /United Kingdom(?: of Great Britain and Northern Ireland)? and (?:the )?(?:Government of )?(?:the )?((?:(?:Federal|Federative|Hellenic|Italian|Socialist|Swiss|French) )?(?:Republic|Kingdom|Confederation) of [A-Z][\p{L} ]*?|[A-Z][\p{L}]+(?: [A-Z][\p{L}]+)*)(?= (?:concerning|on|for|regarding|relating|amending|establishing)\b|$|,)/u.exec(title);
  if (!m) return null;
  const name = m[1].replace(/^(?:Federal |Federative |Hellenic |Italian |Socialist |Swiss )?(?:Republic|Kingdom|Confederation) of /, "").replace(/^(?:French Republic)$/, "France").replace(/^Italian Republic$/, "Italy").replace(/^Swiss Confederation$/, "Switzerland");
  return /^(?:European Union|Seychelles)/.test(name) ? `the ${name}` : name;
}

const RULES = [
  [/concerning Air Services|Air Service Agreement/i, (w) => `Lets airlines fly between the UK and ${w}, on agreed terms.`],
  [/Administrative Assistance in Customs/i, (w) => `Lets customs officers in the UK and ${w} share information and help each other enforce customs rules.`],
  [/originating products/i, () => "Changes the rules for which goods count as made in the countries concerned, which decides whether they get the lower or zero import taxes of the trade deal."],
  [/Social Security Contributions/i, (w) => `Sets which country's social security contributions, such as National Insurance, people pay when they work between the UK and ${w}, so they do not pay twice.`],
  [/Readmission of Persons/i, (w) => `The UK and ${w} each agree to take back people who have no right to stay in the other country.`],
  [/Transfer of Sentenced Persons/i, (w) => `Lets people jailed in the UK or ${w} be moved to serve their sentence in the other country.`],
  [/Conformity Assessment|Certificates of Conformity/i, (w) => `Lets product safety checks done in the UK or ${w} be accepted by the other, so goods need not be tested twice.`],
  [/Employment of Dependants of Members of a Diplomatic/i, (w) => `Lets family members of diplomats from the UK and ${w} take paid work while posted in each other's country.`],
  [/Classified Information/i, (w) => `Sets how the UK and ${w} protect secret information they share with each other.`],
  [/Headquarters Agreement/i, () => "Sets the legal rights and tax treatment of an international organisation based in the UK."],
  [/Mutual Assistance in Criminal Matters/i, () => "Updates how European countries help each other with criminal investigations and court cases."],
  [/Peaceful Uses of Nuclear Energy/i, (w) => `Updates how the UK and ${w} work together on the non-military use of nuclear power.`],
  [/Mobile Roaming/i, () => "Changes the rules on charges for using a mobile phone while visiting the other countries in the agreement."],
  [/Competition Laws/i, () => "Lets UK and European Union competition regulators work together on cases against firms that may be breaking competition law."],
];

export function treatyPlain(t) {
  if (BY_ID[t.id]) return BY_ID[t.id];
  const who = otherSide(t.title);
  for (const [test, say] of RULES) {
    if (!test.test(t.title)) continue;
    return say(who ?? "the other country");
  }
  return null;
}
