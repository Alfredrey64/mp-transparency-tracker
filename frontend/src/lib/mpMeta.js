// What one MP's page is called and says about itself. The app uses it for the tab title; scripts/prerender.mjs uses it for the page sent before the app starts, which is what
// search engines and link previews read. Both come from here so they cannot disagree. Pure, so the build can load it.

export const mpTitle = (mp) => (mp.constituency ? `${mp.name}, MP for ${mp.constituency} | Domesday Live` : `${mp.name}, MP | Domesday Live`);

export const MP_PAGE_OFFERS = "See what they have declared in the register of interests, how they have voted and what they have claimed in business costs, from official records.";

export function mpDescription(mp) {
  const who = mp.party ? `${mp.name} (${mp.party})` : mp.name;
  const seat = mp.constituency ? `the MP for ${mp.constituency}` : "an MP";
  return `${who} is ${seat}. ${MP_PAGE_OFFERS}`;
}
