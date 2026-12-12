// registerDetails.js
//
// What the Commons register says about an entry beyond its one-line summary: how a family member is related and who they work for, how a property is owned and whether it
// earns rent, whether shares are held jointly or for someone else, the job behind a payment, and the day an entry ended. Each detail is Parliament's own value, set out as a
// short labelled line. Pure functions, no network, so they can be tested. Written for fetch-register-details.js.

// The register's category numbers. Gifts, donations and visits are left out: their dates are when something was given or a trip finished, not when an interest ended.
const JOB = new Set([2, 12]);
const PROPERTY = 7;
const SHARES = 8;
const OTHER = 9;
const FAMILY = new Set([10, 11]);
const CAN_END = new Set([...JOB, PROPERTY, SHARES, OTHER, ...FAMILY]);

const value = (item, name) => {
  const v = item?.fields?.find((f) => f.name === name)?.value;
  if (typeof v === "string") return v.trim().replace(/\s+/g, " ").replace(/[.;,]+$/, "") || null;
  return v ?? null;
};
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const labelled = (label, v) => (v ? `${label}: ${v}` : null);

function lines(item) {
  const category = item?.category?.id;
  const get = (name) => value(item, name);
  if (FAMILY.has(category)) {
    const pattern = get("WorkingPattern");
    const job = get("JobTitle");
    return [labelled("Relationship", get("FamilyRelationType")), job && `Job: ${job}${pattern ? ` (${String(pattern).toLowerCase()})` : ""}`, labelled("Employer", get("Employer"))];
  }
  if (category === PROPERTY) {
    const count = Number(get("NumberOfProperties"));
    const what = get("PropertyDescription");
    const owner = get("PropertyOwnerDetails");
    return [what && capital(what), labelled("Ownership", owner && capital(owner)), get("RegistrableRentalIncome") === true && "Earns rental income", count > 1 && `Number of properties: ${count}`];
  }
  if (category === SHARES) {
    const size = get("ShareholdingThreshold")?.replace(/^\([iv]+\)\s*/i, "").replace(/^(other )?shareholdings[:,]\s*/i, "");
    return [size && capital(size), labelled("What it does", get("OrganisationDescription")), labelled("Held jointly or for", get("HeldOnBehalfOf")), labelled("Managed by", get("ManagedBy"))];
  }
  if (JOB.has(category)) {
    return [labelled("Job", get("JobTitle")), labelled("The payer's business", get("PayerNatureOfBusiness")), get("HasSoughtAcobaAdvice") === true && "Advice was sought under the rules on jobs after government"];
  }
  if (category === OTHER) return [get("MiscellaneousInterestType")];
  return [];
}

// { d: [line, ...], e: "2026-08-11" }, with only the parts there are, or null when the register adds nothing to the summary.
export function detailsOf(item) {
  const d = lines(item).filter(Boolean);
  const end = CAN_END.has(item?.category?.id) ? String(value(item, "EndDate") ?? "").slice(0, 10) : "";
  const e = /^\d{4}-\d{2}-\d{2}$/.test(end) ? end : null;
  if (!d.length && !e) return null;
  return { ...(d.length ? { d } : {}), ...(e ? { e } : {}) };
}

// The file the site reads: the details of every entry that has any, by the entry's number, and the numbers of all the entries Parliament publishes now, so that a saved entry
// which has since left the register can be told apart from a current one.
export function summariseDetails(items, generated) {
  const entries = {};
  for (const item of items) {
    const found = detailsOf(item);
    if (found) entries[item.id] = found;
  }
  return { generated, published: items.map((item) => item.id).sort((a, b) => a - b), entries };
}
