// Plain words for what Companies House holds about a company (data/companyRecords.json): what kind of company it is, the size its latest accounts were filed as, and
// the names it has had. Only what the record says; a kind or a type of accounts not listed here is left out, not guessed at.
const KIND = {
  ltd: ["Private limited company", "Owned by its shareholders; its shares are not sold to the public."],
  plc: ["Public limited company", "Its shares can be bought by the public."],
  llp: ["Limited liability partnership", "A business run by its partners, called members."],
  "private-limited-guarant-nsc": ["Company limited by guarantee", "It has members instead of shareholders, as clubs, charities and campaigns often do."],
  "private-limited-guarant-nsc-limited-exemption": ["Company limited by guarantee", "It has members instead of shareholders, as clubs, charities and campaigns often do."],
  "private-unlimited": ["Private unlimited company", "Its owners are not protected from its debts."],
  "private-unlimited-nsc": ["Private unlimited company", "Its owners are not protected from its debts."],
  "oversea-company": ["Company from overseas", "Registered abroad, and on file here because it has a place of business in the UK."],
  "registered-society-non-jurisdictional": ["Registered society", "Run for the benefit of its members or a community."],
};
const ACCOUNTS = {
  "micro-entity": ["Micro-entity", "the smallest size of company"],
  small: ["Small company", "the second smallest size"],
  "total-exemption-full": ["Small company", "without an audit"],
  "total-exemption-small": ["Small company", "without an audit"],
  "unaudited-abridged": ["Small company", "shortened and without an audit"],
  medium: ["Medium-sized company", ""],
  full: ["Full accounts", "usual for a larger company"],
  group: ["Group accounts", "it heads a group of companies"],
  "audit-exemption-subsidiary": ["Subsidiary company", "owned by another company, and excused an audit for that reason"],
  "audited-abridged": ["Small company", "shortened, with an audit"],
  dormant: ["Dormant", "no significant money moved through it that year"],
};
const date = (iso, opts) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

export function companyFacts(record, today = new Date()) {
  if (!record?.made) return [];
  const made = new Date(`${record.made}T00:00:00Z`);
  const years = today.getUTCFullYear() - made.getUTCFullYear() - (today.getUTCMonth() < made.getUTCMonth() || (today.getUTCMonth() === made.getUTCMonth() && today.getUTCDate() < made.getUTCDate()) ? 1 : 0);
  const out = [{ label: "Registered", value: date(record.made, { month: "long", year: "numeric" }), note: years < 1 ? "Less than a year old." : `${years} ${years === 1 ? "year" : "years"} old.` }];
  const kind = KIND[record.type];
  if (kind) out.push({ label: "Kind of company", value: kind[0], note: kind[1] });
  const accounts = record.accounts && ACCOUNTS[record.accounts[0]];
  if (accounts) out.push({ label: "Latest accounts filed as", value: accounts[0], note: `${accounts[1] ? `${accounts[1][0].toUpperCase()}${accounts[1].slice(1)}. ` : ""}For the year to ${date(record.accounts[1], { day: "numeric", month: "long", year: "numeric" })}.` });
  if (record.was?.length) out.push({ label: "Used to be called", value: record.was[0][0], note: `Until ${date(record.was[0][1], { month: "long", year: "numeric" })}.${record.was.length > 1 ? ` Before that: ${record.was.slice(1).map((n) => n[0]).join(", ")}.` : ""}` });
  return out;
}
