import { getDonorSector, industryOf as donorIndustry } from "./donorSectors";
import { getDonorProfile } from "./donorProfiles";
import { companyKey } from "./holdingsView";
import { domainFor, describedAs } from "./companyLogos";
import { industryOf as companyIndustry, OTHER } from "./companyIndustry";

// What the site can say, from sources it already holds, about a name that appears in the registers: who or what it is, how its industry was decided, where to read more. Nothing
// here is written by a model or guessed: every line comes from a saved official record, a hand-written profile with its source, or the company's own website as listed in Wikidata,
// and each says where it came from. A name the site knows nothing about gets only what the register itself says, which the dialog adds.

const COMPANIES_HOUSE = (number) => `https://find-and-update.company-information.service.gov.uk/company/${encodeURIComponent(number)}`;

// How a donor's industry label was reached, in a sentence a reader can check.
export function howLabelled(tag) {
  if (!tag) return null;
  const via = {
    "companies-house": `Registered at Companies House as ${tag.companyName}${tag.companyNumber ? ` (number ${tag.companyNumber})` : ""}; its business codes put it in this industry.`,
    "companies-house-crn": `Registered at Companies House as ${tag.companyName}${tag.companyNumber ? ` (number ${tag.companyNumber})` : ""}; its business codes put it in this industry.`,
    "checked-by-hand": "Checked by hand against a published account of what the business does.",
    "known-union-list": "A trade union.",
    "donor-status": "From the type of donor the register gives.",
    "register-description": tag.described ? `The register describes the payer as “${tag.described}”.` : "From the register's own description of the payer.",
    "manual-override": "Set by hand.",
  }[tag.source];
  return via ?? null;
}

// A government or its agency named as the source of a visit, trip or payment. It is not a business, so it gets no industry, and the name itself is the only evidence used.
export const isGovernmentBody = (name) => /\b(government of|republic of|kingdom of|state of|ministry of|embassy|high commission|prime minister'?s office|foreign office|consulate)\b/i.test(name ?? "");

const WHY = { description: "from what the register says the company does", name: "from the company's name", "known company": "a well-known company, placed by hand" };

// kind "donor": a payer or donor (the donor file decides the industry). kind "company": something a member holds shares in (the holdings rules decide it, from the register's description).
export function aboutEntity(name, { kind = "donor", description = "" } = {}) {
  const tag = getDonorSector(name);
  const profile = getDonorProfile(name);
  const key = companyKey(name);
  const domain = domainFor(key);
  const fromDonors = tag ? donorIndustry(tag) : null;
  const held = kind === "company" ? companyIndustry(name, description, key) : null;
  const industry = fromDonors ?? (held && held.industry !== OTHER ? held.industry : null);
  const government = !industry && !profile && isGovernmentBody(name);
  const links = [];
  if (profile?.sourceUrl) links.push({ text: "Read more", href: profile.sourceUrl });
  if (tag?.companyNumber) links.push({ text: "Its record at Companies House", href: COMPANIES_HOUSE(tag.companyNumber) });
  if (tag?.evidence) links.push({ text: "The page it was checked against", href: tag.evidence });
  if (domain) links.push({ text: `Its own website (${domain})`, href: `https://${domain}` });
  return {
    name,
    blurb: profile?.description ?? (government ? "A government body, or one acting for a government, going by its name. The register lists it as the source of a visit, trip or payment." : null),
    government,
    describedAs: describedAs(key),
    industry,
    label: fromDonors ? howLabelled(tag) : held && industry ? `Placed in this industry ${WHY[held.why] ?? "by the site's rules"}.` : howLabelled(tag),
    unplaced: !industry,
    links,
    key,
  };
}
