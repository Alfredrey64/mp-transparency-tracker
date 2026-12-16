// The cards for "Who handles the money where you live", worked out from one postcodes.io result. `police` and `mayor` come from lib/areaReps.js, and `tax` is councilTaxByCouncil.json (the Band D bill for each council in England, one figure a year from 2010 to 2011).

const money = (v) => `£${Math.round(v).toLocaleString("en-GB")}`;
const median = (list) => { const s = [...list].sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

// The Band D bill for a council: this year's, what it was five years before, and the middle council in England for comparison.
export function bandDFor(tax, code) {
  const row = tax.rows.find((r) => r[3] === code);
  if (!row) return null;
  const series = row[2];
  const last = series.at(-1);
  if (last == null) return null;
  const before = series.at(-6) ?? null;
  const middle = median(tax.rows.map((r) => r[2].at(-1)).filter((v) => v != null));
  return { name: row[0], last, before, middle, year: tax.year };
}

const NATION = {
  Scotland: { gov: "the Scottish Government", health: "NHS Scotland" },
  Wales: { gov: "the Welsh Government", health: "NHS Wales" },
  "Northern Ireland": { gov: "the Northern Ireland Executive", health: "Health and Social Care in Northern Ireland" },
};

// The local health board postcodes.io gives for Wales and Scotland ("Lothian" becomes "NHS Lothian"; Wales already gives the full name). Northern Ireland's field names a body that no longer exists, so it is not used.
export function healthBoardName(r) {
  const n = (r.nhs_ha ?? "").trim();
  if (!n || (r.country !== "Wales" && r.country !== "Scotland")) return null;
  return /^NHS\b/i.test(n) ? n : r.country === "Scotland" ? `NHS ${n}` : n;
}

export function areaFundingCards({ r, police, mayor, tax }) {
  const cards = [];
  const england = r.country === "England";
  const nation = NATION[r.country];
  const district = r.admin_district;
  const county = r.admin_county && r.admin_county !== district ? r.admin_county : null;

  // The council
  const band = england ? bandDFor(tax, r.codes?.admin_district) : null;
  const council = {
    key: "council", kicker: "Your council", name: county ? `${district} and ${county}` : (district ?? "Your council"),
    text: county
      ? `Two councils cover your address: ${district} (the district) and ${county} (the county). Their money comes from government grants, business rates and council tax.`
      : r.country === "Northern Ireland"
        ? "Its money comes from rates charged on homes and businesses, and from government grants."
        : "Its money comes from government grants, business rates and council tax. It decides how much to charge, within the limits the government sets.",
  };
  if (band) {
    council.fig = { value: money(band.last), label: `Band D council tax, ${band.year} to ${String(band.year + 1).slice(2)}: the whole bill, including the police and fire parts` };
    const diff = band.last - band.middle;
    council.more = `The middle council in England charges ${money(band.middle)}, so yours is ${money(Math.abs(diff))} ${diff >= 0 ? "above" : "below"} it.${band.before ? ` Five years ago it was ${money(band.before)}.` : ""}`;
  } else if (nation) {
    council.more = `Local taxes are set up differently in ${r.country}, and this page does not have their figures.`;
  }
  cards.push(council);

  // The NHS
  if (england) {
    cards.push({ key: "nhs", kicker: "Your NHS", name: r.icb ?? "Your integrated care board", text: "The integrated care board plans and pays for NHS care in your area. It gets its money from NHS England, which shares out the health budget by a formula based on how many patients are registered and how much care they need." });
  } else if (nation) {
    const board = healthBoardName(r);
    cards.push({ key: "nhs", kicker: "Your NHS", name: board ?? nation.health, text: `${board ? `${board} is your local health board. ` : ""}Health is run by ${nation.gov}, which decides how to spend its block grant from the UK government. The Barnett formula sets how that grant changes.` });
  }

  // The police
  if (police) {
    const who = police.kind === "commissioner" ? (police.person?.name ? `The police and crime commissioner is ${police.person.name}.` : "A police and crime commissioner oversees the force.")
      : police.kind === "mayor" ? (police.person?.name ? `${police.post ?? "The mayor"}, ${police.person.name}, oversees the force.` : "A mayor oversees the force.")
        : police.kind === "city" ? "The City of London has its own police force."
          : "Policing is devolved here, so it is not paid through the Home Office grant used in England and Wales.";
    const paid = england || r.country === "Wales" ? " In England and Wales a force is paid by a Home Office grant plus the police part of council tax." : "";
    cards.push({ key: "police", kicker: "Your police", name: police.force, text: `${who}${paid}` });
  }

  // Schools and roads
  if (england) {
    cards.push({ key: "schools", kicker: "Your schools", name: county ?? district ?? "Your council", text: "The council receives the schools grant from the Department for Education and shares it between schools by a local formula, inside national rules." });
    cards.push({ key: "roads", kicker: "Your roads", name: "Your council, and National Highways", text: "Local roads are looked after by your council. Motorways and the main A roads are run by National Highways, paid from a five-year strategy." });
  } else if (nation) {
    cards.push({ key: "gov", kicker: "Who decides most things", name: nation.gov[0].toUpperCase() + nation.gov.slice(1), text: "Schools, health, roads and much else are devolved, so the devolved government sets their budgets from its block grant." });
  }

  // A regional mayor
  if (mayor?.authority) {
    cards.push({ key: "mayor", kicker: "Your regional authority", name: mayor.authority, text: mayor.person?.name ? `${mayor.post ?? "The mayor"} is ${mayor.person.name}.` : "It has no elected mayor yet." });
  }
  return cards;
}
