// "What it is" for a donor the site has no hand-written note about: the best thing that can be said from records, never a guess about a person. In order: the company's own
// filing at Companies House, then what the name or the register's donor type plainly says. `records` and `codes` are passed in so only the box that needs them loads them.
import { companyNumberOf } from "./companyNumber";

const month = (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const lower = (text) => text.charAt(0).toLowerCase() + text.slice(1);
const COUNCIL_GROUP = /^(.+?)\s+(labour|conservatives?|lib(?:eral)? dem(?:ocrat)?s?|green)\s+(?:council(?:lors?)?\s*)?(?:group|councillors)$/i;
const partyNamed = (word) => (/^lib/i.test(word) ? "Liberal Democrat" : /^lab/i.test(word) ? "Labour" : /^con/i.test(word) ? "Conservative" : "Green");

const BY_TYPE = {
  "Trade Union": "A trade union: an organisation that people join to bargain together over pay and conditions at work.",
  "Unincorporated Association": "A club or group that is not set up as a company. The register records no more about what it does.",
  "Friendly Society": "A society registered to be run for the benefit of its members.",
  Trust: "A trust: money or property that trustees look after for named people or for a purpose.",
  "Registered Political Party": "A political party registered with the Electoral Commission.",
  Individual: "A private person. The register records their name and nothing about who they are, and the site holds no published source that says, so it does not guess.",
  "Limited Liability Partnership": "A limited liability partnership: a business run by its partners. The site holds no description of what it does.",
  Company: "A company. The site holds no description of what it does.",
};

function fromRecord(record, codes) {
  const activities = (record.codes ?? []).filter((c) => c !== "99999" && c !== "74990").map((c) => codes[c]).filter(Boolean);
  const parts = [record.made ? `A company on the Companies House register since ${month(record.made)}.` : "A company on the Companies House register."];
  if (activities.length) parts.push(`The business it has on file: ${activities.map(lower).join("; ")}.`);
  else if (record.codes?.includes("99999")) parts.push("Its filing says it is dormant.");
  else if (record.codes?.includes("74990")) parts.push("Its filing says it does not trade.");
  if (record.status === "dissolved") parts.push("It has since been dissolved.");
  if (record.status === "strike-off proposed") parts.push("Companies House shows a proposal to strike it off.");
  return parts.join(" ");
}

// { text, from } where `from` names the source when it is not plain from the words; null when there is nothing to add.
export function donorAbout({ name, status, number }, { records = {}, codes = {} } = {}) {
  const record = records[companyNumberOf(number)];
  if (record?.made || record?.codes) return { text: fromRecord(record, codes), from: "From the company's record at Companies House." };
  const group = COUNCIL_GROUP.exec(name ?? "");
  if (group) {
    return { text: `${partyNamed(group[2])} councillors in ${group[1]}, acting as a group.`, from: "Going by its name, which is how the register lists it." };
  }
  const text = BY_TYPE[status];
  return text ? { text, from: "From the type of donor the register gives." } : null;
}
