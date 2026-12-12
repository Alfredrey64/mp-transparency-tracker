// registerDetails.js
//
// Everything the Commons register says about an entry beyond its one-line summary, set out as short labelled lines, and the day an entry ended. Each line is Parliament's own
// value. Pure functions, no network, so they can be tested. Written for fetch-register-details.js.
//
// The one thing deliberately left out is the public address Parliament prints for a donor or payer, which for a private person is where they live; the entry's source link
// has it. Any other field not listed here is named by unknownFields(), so that a new one added to the register is noticed rather than silently dropped.

// The register's category numbers. Gifts, donations and visits cannot "end": their dates are when something was given or a trip finished.
const PAY = new Set([1, 2]);
const ROLE = 12;
const GIVEN = new Set([3, 4, 6]);
const VISIT = 5;
const PROPERTY = 7;
const SHARES = 8;
const OTHER = 9;
const FAMILY = new Set([10, 11]);
const CAN_END = new Set([...PAY, ROLE, PROPERTY, SHARES, OTHER, ...FAMILY]);

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const day = (iso) => {
  const found = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso ?? ""));
  return found ? `${Number(found[3])} ${MONTHS[Number(found[2]) - 1]} ${found[1]}` : null;
};

const tidy = (v) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").replace(/[.;,]+$/, "") || null : v ?? null);
// Reads one set of fields by name. A field that is a list (a visit's donors) is read with `list`.
const reader = (fields) => {
  const get = (name) => tidy(fields?.find((f) => f.name === name)?.value);
  get.list = (name) => (fields?.find((f) => f.name === name)?.values ?? []).map(reader);
  return get;
};
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const labelled = (label, v) => (v ? `${label}: ${v}` : null);
const pounds = (v) => (v == null || v === "" || Number.isNaN(Number(v)) ? null : `£${Number(v).toLocaleString("en-GB", { maximumFractionDigits: 2 })}`);
const between = (label, from, to) => {
  const [a, b] = [day(from), day(to)];
  return a && b ? `${label}: ${a} to ${b}` : a ? `${label}: ${a}` : b ? `${label} until: ${b}` : null;
};
const inKind = (get) => get("PaymentType") === "In kind" && "Given in kind, not as money";

function payLines(get) {
  const hours = get("HoursWorked");
  const period = get("PeriodForHoursWorked");
  const donated = get("IsPaymentDonated") === true;
  return [
    labelled("What it was for", get("PaymentDescription")),
    labelled("Job", get("JobTitle")),
    labelled("How often it is paid", get("RegularityOfPayment")),
    day(get("StartDate")) && `Started: ${day(get("StartDate"))}`,
    day(get("ReceivedDate")) && `Received: ${day(get("ReceivedDate"))}`,
    hours != null && `Hours worked: ${Number(hours)}${period ? ` (${String(period).toLowerCase()})` : ""}`,
    labelled("About the hours", get("HoursDetails")),
    inKind(get),
    get("PaymentReceived") === false && "Not yet received",
    get("IsUltimatePayerDifferent") === true && labelled("Paid in the end by", [get("UltimatePayerName"), get("UltimatePayerNatureOfBusiness")].filter(Boolean).join(", ")),
    get("UltimatePayerProtectedByConfidentiality") === true && "Who pays in the end is withheld as confidential",
    donated && labelled("The money was given away", [get("DonateePaidBy"), get("DonateeType"), get("DonateeDetails")].filter(Boolean).join("; ")),
  ];
}

function roleLines(get) {
  return [
    labelled("Job", get("JobTitle")),
    labelled("Paid by", get("PayerName")),
    labelled("The payer's business", get("PayerNatureOfBusiness")),
    get("PayerIsPrivateIndividual") === true && "The payer is a private individual",
    get("IsPaidAsDirectorOfPayer") === true && "Paid as a director of the payer",
    day(get("StartDate")) && `Started: ${day(get("StartDate"))}`,
    get("IsUntilFurtherNotice") === true && !day(get("EndDate")) && "Continuing until further notice",
    get("HasSoughtAcobaAdvice") === true && "Advice was sought under the rules on jobs after government",
  ];
}

function givenLines(get) {
  const company = get("DonorCompanyName");
  const number = get("DonorCompanyIdentifier");
  return [
    labelled("What was given", get("PaymentDescription")),
    labelled("From", get("DonorName")),
    labelled("Kind of donor", get("DonorStatus")),
    company && `Registered as: ${company}${number ? ` (${get("DonorCompanyIdentifierSource") ?? "number"} ${number})` : ""}`,
    labelled("Website", get("DonorCompanyUrl")),
    labelled("About the donor", [get("DonorTrustDetails"), get("DonorOtherDetails")].filter(Boolean).join("; ")),
    // The register answers this in one of two set phrases; (b) means it went to the MP, which needs no line.
    /^\(a\)/.test(get("DonationSource") ?? "") && "Given to a local or central party organisation, but linked to this MP",
    between("Received", get("ReceivedDate"), get("ReceivedEndDate")),
    day(get("AcceptedDate")) && `Accepted: ${day(get("AcceptedDate"))}`,
    inKind(get),
    get("IsSoleBeneficiary") === false && "Shared with others",
    labelled("Linked to the all-party group on", get("Appg")),
  ];
}

function visitLines(get) {
  const places = get.list("VisitLocations").map((p) => [p("Destination"), p("Country")].filter(Boolean).join(", ")).filter(Boolean);
  const funders = get.list("Donors").map((d) => {
    const what = [d("PaymentDescription"), pounds(d("Value"))].filter(Boolean).join(", ");
    return d("Name") && `Paid for by: ${d("Name")}${what ? ` (${what})` : ""}`;
  });
  return [
    labelled("Where", places.join("; ")),
    between("Dates", get("StartDate"), get("EndDate")),
    labelled("Why", get("Purpose")),
    ...funders,
    labelled("Linked to the all-party group on", get("Appg")),
  ];
}

function propertyLines(get) {
  const what = get("PropertyDescription") ?? get("PropertyType");
  const owner = get("PropertyOwnerDetails");
  const count = Number(get("NumberOfProperties"));
  const rent = get("RegistrableRentalIncome") === true;
  return [
    what && capital(what),
    labelled("Where", [get("Location"), get("Country")].filter(Boolean).join(", ")),
    get("IsLand") === true && labelled("Land used for", get("LandUse")),
    labelled("Ownership", owner && capital(owner)),
    count > 1 && `Number of properties: ${count}`,
    day(get("StartDate")) && `Held since: ${day(get("StartDate"))}`,
    rent && "Earns rental income",
    rent && between("Rent registered", get("RentalIncomeStartDate"), get("RentalIncomeEndDate")),
    labelled("About the rent", get("RentalIncomeDetails")),
  ];
}

function shareLines(get) {
  const size = get("ShareholdingThreshold")?.replace(/^\([iv]+\)\s*/i, "").replace(/^(other )?shareholdings[:,]\s*/i, "");
  return [
    size && capital(size),
    labelled("What it does", get("OrganisationDescription")),
    labelled("Held jointly or for", get("HeldOnBehalfOf")),
    labelled("Managed by", get("ManagedBy")),
    day(get("RegistrableDate")) && `Registrable from: ${day(get("RegistrableDate"))}`,
  ];
}

function familyLines(get) {
  const pattern = get("WorkingPattern");
  const job = get("JobTitle");
  return [labelled("Relationship", get("FamilyRelationType")), job && `Job: ${job}${pattern ? ` (${String(pattern).toLowerCase()})` : ""}`, labelled("Employer", get("Employer"))];
}

function otherLines(get) {
  return [
    labelled("Kind", get("MiscellaneousInterestType")),
    labelled("Details", get("Description")),
    labelled("From", get("DonorName")),
    day(get("AroseOn")) && `Since: ${day(get("AroseOn"))}`,
  ];
}

function linesFor(category, get) {
  if (PAY.has(category)) return payLines(get);
  if (category === ROLE) return roleLines(get);
  if (GIVEN.has(category)) return givenLines(get);
  if (category === VISIT) return visitLines(get);
  if (category === PROPERTY) return propertyLines(get);
  if (category === SHARES) return shareLines(get);
  if (FAMILY.has(category)) return familyLines(get);
  if (category === OTHER) return otherLines(get);
  return [];
}

// { d: [line, ...], e: "2026-08-11" }, with only the parts there are, or null when the register adds nothing. `parent` is the entry this one is filed under (the role a
// payment was made for), which is often the only place the payer is named.
export function detailsOf(item, parent) {
  const category = item?.category?.id;
  const summary = String(item?.summary ?? "").replace(/[.\s]+$/, "").toLowerCase();
  const d = linesFor(category, reader(item?.fields))
    .filter(Boolean)
    // A line that only says the summary again adds nothing.
    .filter((line) => line.slice(line.indexOf(": ") + 1).trim().toLowerCase() !== summary);
  if (parent?.summary) d.unshift(`Paid under: ${tidy(parent.summary)}`);
  if (item?.rectified) d.push(`Marked by the register as corrected${tidy(item.rectifiedDetails) ? `: ${tidy(item.rectifiedDetails)}` : ""}`);
  const end = CAN_END.has(category) ? String(reader(item?.fields)("EndDate") ?? "").slice(0, 10) : "";
  const e = /^\d{4}-\d{2}-\d{2}$/.test(end) ? end : null;
  if (!d.length && !e) return null;
  return { ...(d.length ? { d } : {}), ...(e ? { e } : {}) };
}

// Every field name the lines above are built from, and the ones left out on purpose.
const READ = new Set([
  "PaymentDescription", "JobTitle", "RegularityOfPayment", "StartDate", "ReceivedDate", "HoursWorked", "PeriodForHoursWorked", "HoursDetails", "PaymentType", "PaymentReceived", "Value",
  "IsUltimatePayerDifferent", "UltimatePayerName", "UltimatePayerNatureOfBusiness", "IsPaymentDonated", "DonateePaidBy", "DonateeType", "DonateeDetails", "PayerName", "PayerNatureOfBusiness",
  "PayerIsPrivateIndividual", "IsPaidAsDirectorOfPayer", "IsUntilFurtherNotice", "HasSoughtAcobaAdvice", "EndDate", "DonorName", "DonorStatus", "DonorCompanyName", "DonorCompanyIdentifier",
  "DonorCompanyIdentifierSource", "DonorCompanyUrl", "UltimatePayerProtectedByConfidentiality", "DonorTrustDetails", "DonorOtherDetails", "DonationSource", "ReceivedEndDate", "AcceptedDate", "IsSoleBeneficiary", "Appg", "VisitLocations", "Country",
  "Destination", "Purpose", "Donors", "Name", "IsPrivateIndividual", "PropertyDescription", "PropertyType", "PropertyOwnerDetails", "NumberOfProperties", "RegistrableRentalIncome", "Location",
  "IsLand", "LandUse", "RentalIncomeStartDate", "RentalIncomeEndDate", "RentalIncomeDetails", "IsSoleOwner", "IsAnyRentalIncomePaidToAnotherPerson", "ShareholdingThreshold",
  "OrganisationName", "OrganisationDescription", "HeldOnBehalfOf", "ManagedBy", "RegistrableDate", "WorkingPattern", "Employer", "PersonName", "EndDate", "FamilyRelationType",
  "FamilyMemberRelationshipLevel", "MiscellaneousInterestType", "Description", "AroseOn",
]);
const LEFT_OUT = new Set(["DonorPublicAddress", "PayerPublicAddress", "UltimatePayerAddress", "PublicAddress"]);

export function unknownFields(items) {
  const unknown = new Set();
  const look = (fields) => {
    for (const f of fields ?? []) {
      if (!READ.has(f.name) && !LEFT_OUT.has(f.name)) unknown.add(f.name);
      for (const group of f.values ?? []) look(group);
    }
  };
  for (const item of items) look(item.fields);
  return [...unknown].sort();
}

export const SHARDS = 16;
export const shardFor = (memberId) => String(Number(memberId) % SHARDS).padStart(2, "0");

// The files the site reads. `index` is small and every screen that marks entries loads it: the numbers of the entries Parliament publishes now (so a saved entry that has
// since left the register can be told apart) and the day each ended one ended. `shards` hold the lines, split by member so that an MP's page loads only its share.
export function buildFiles(items, generated) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const ended = {};
  const shards = Object.fromEntries(Array.from({ length: SHARDS }, (_, i) => [shardFor(i), {}]));
  for (const item of items) {
    const found = detailsOf(item, byId.get(item.parentInterestId));
    if (found?.e) ended[item.id] = found.e;
    if (found?.d) shards[shardFor(item.member?.id ?? 0)][item.id] = found.d;
  }
  return { index: { generated, published: items.map((item) => item.id).sort((a, b) => a - b), ended }, shards };
}
