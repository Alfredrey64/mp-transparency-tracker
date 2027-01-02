// The picture beside each organisation in "Who gets the most meetings". A name has one only where the site is beyond doubt the organisation's own: anything else shows its initials.
// scripts/fetch-company-logos.mjs reads the sites below and saves each one's own icon in public/logos/.
import { donorFace } from "./donorFaces";
import { logoSlug } from "./companyLogos";
import { LOGO_FILES } from "./companyLogoFiles";

export const ORG_DOMAINS = [
  ["Local Government Association", "local.gov.uk"], ["BBC", "bbc.co.uk"], ["Tata Steel", "tatasteel.com"], ["Mencap", "mencap.org.uk"], ["BAE Systems", "baesystems.com"],
  ["Confederation of British Industry", "cbi.org.uk"], ["Communication Workers Union (United Kingdom)", "cwu.org"], ["Ofcom", "ofcom.org.uk"],  ["Institute of Directors", "iod.com"], ["Institute for Government", "instituteforgovernment.org.uk"], ["Resolution Foundation", "resolutionfoundation.org"], ["Heathrow Airport", "heathrow.com"],
  ["Network Rail", "networkrail.co.uk"], ["TheCityUK", "thecityuk.com"], ["SSE plc", "sse.com"], ["Standard Chartered", "sc.com"], ["Church of England", "churchofengland.org"],
  ["University of Cambridge", "cam.ac.uk"], ["London School of Economics", "lse.ac.uk"], ["London Councils", "londoncouncils.gov.uk"], ["Centre for European Reform", "cer.eu"],
];

// Wordmarks from Wikimedia Commons (free to use), for bodies whose own icon is too small to show sharply.
export const ORG_FILES = { "Tata Steel": "/donors/tata-steel.png", "BAE Systems": "/donors/bae-systems.png" };

export function orgLogo(article) {
  if (ORG_FILES[article]) return ORG_FILES[article];
  const domain = ORG_DOMAINS.find(([a]) => a === article)?.[1];
  const slug = domain && logoSlug(domain);
  if (slug && LOGO_FILES[slug]) return `/logos/${slug}.${LOGO_FILES[slug]}`;
  const face = donorFace(article.replace(/ \(.*\)$/, ""));
  return face?.kind === "logo" ? face.src : null;
}
