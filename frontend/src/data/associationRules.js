// When an unincorporated association has to tell the Electoral Commission where its money came from: Schedule 19A of the Political Parties, Elections and Referendums Act 2000.
// The Monday check reads the Schedule again and says if any of these figures is no longer in it (scripts/audit-content.mjs).
export const ASSOCIATION_RULES = {
  ignore: 500, // gifts and contributions of this much or less are left out of the sums
  reportOver: 11180, // gifts from one source in a year above this are reported
  notifyOver: 37270, // the duty starts once the association itself has given more than this in a year
  checked: "2026-12-29",
  source: "https://www.legislation.gov.uk/ukpga/2000/41/schedule/19A",
};
