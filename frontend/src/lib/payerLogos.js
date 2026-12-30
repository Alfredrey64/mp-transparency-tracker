// The picture beside each payer in the list of one-off payments on the What MPs cost and earn page. A payer is matched by the name the register writes, and only where the organisation is
// beyond doubt the one meant. Organisations' own website icons are saved in public/logos/ by scripts/fetch-company-logos.mjs, which reads the domains below. A payer with no entry here
// and none in donorFaces.js shows its initials: a blank is better than a wrong badge.
import { donorFace } from "./donorFaces";
import { logoSlug } from "./companyLogos";
import { LOGO_FILES } from "./companyLogoFiles";

export const PAYER_DOMAINS = [
  [/^google\b/i, "google.com"], [/^x corp\b/i, "x.com"], [/^gb news\b/i, "gbnews.com"], [/^telegraph media/i, "telegraph.co.uk"], [/^daily mail\b/i, "dailymail.co.uk"],
  [/washington post/i, "washingtonpost.com"], [/^dow jones\b/i, "dowjones.com"], [/^news corp uk\b/i, "news.co.uk"], [/london standard/i, "standard.co.uk"],
  [/^bloomsbury publishing/i, "bloomsbury.com"], [/random house/i, "penguin.co.uk"], [/fremantle|freemantle/i, "fremantle.com"],
  [/^hsbc\b/i, "hsbc.com"], [/^ubs\b/i, "ubs.com"], [/^j\.?p\.? morgan/i, "jpmorgan.com"], [/^deutsche bank/i, "db.com"], [/^blackrock\b/i, "blackrock.com"], [/^capital group$/i, "capitalgroup.com"],
  [/^kepler cheuvreux/i, "keplercheuvreux.com"], [/^slaughter (&|and) may/i, "slaughterandmay.com"], [/^macfarlanes\b/i, "macfarlanes.com"], [/^dentons\b/i, "dentons.com"], [/^withers\b/i, "withersworldwide.com"],
  [/^gherson\b/i, "gherson.com"], [/^lockton\b/i, "lockton.com"], [/^battery ventures/i, "battery.com"], [/^brevan howard/i, "brevanhoward.com"], [/^barings\b/i, "barings.com"],
  [/^francisco partners/i, "franciscopartners.com"], [/^caxton associates/i, "caxton.com"], [/^towerbrook/i, "towerbrook.com"], [/^slalom\b/i, "slalom.com"], [/^hoover institution/i, "hoover.org"],
  [/council of insurance agents/i, "ciab.com"], [/^multiverse\b/i, "multiverse.io"], [/^rl ?datix/i, "rldatix.com"], [/^bpp holdings/i, "bpp.com"], [/^property ?mark/i, "propertymark.co.uk"],
  [/^management consultancies association/i, "mca.org.uk"], [/^signum global/i, "signumglobal.com"], [/^i squared capital/i, "isquaredcapital.com"], [/^bisonti partners/i, "investcorp.com"],
  [/cameo\)?$/i, "cameo.com"], [/^direct bullion/i, "directbullion.com"], [/university of oxford/i, "ox.ac.uk"],
  [/edinburgh international book festival/i, "edbookfest.co.uk"], [/^how ?to academy/i, "howtoacademy.com"], [/^irish funds/i, "irishfunds.ie"], [/^visana\b/i, "visana.ch"],
  [/^alcs\b/i, "alcs.co.uk"], [/^doughty street/i, "doughtystreet.co.uk"], [/^royal naval reserve/i, "royalnavy.mod.uk"],
];

export function payerLogo(name) {
  const text = String(name ?? "").trim();
  const domain = PAYER_DOMAINS.find(([test]) => test.test(text))?.[1];
  const slug = domain ? logoSlug(domain) : null;
  if (slug && LOGO_FILES[slug]) return { kind: "logo", src: `/logos/${slug}.${LOGO_FILES[slug]}` };
  return donorFace(text);
}
