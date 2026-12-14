// A source link for figures that a scheduled job rewrites: named and addressed from the release the job actually read, so it cannot be left naming an earlier edition.
// GOV.UK makes a statistics page's address from its title.
export const govStatistic = (publisher, release) => ({
  label: `${publisher}, ${release}`,
  url: `https://www.gov.uk/government/statistics/${release.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`,
});
