// The little picture shown beside the best-known companies on the Shares and investments page. Each is the company's own website icon, saved on this site (public/logos/) by
// scripts/fetch-company-logos.mjs, so a visitor's browser never asks anyone else for it. A company is matched by its key (companyKey in lib/holdingsView.js) and only where the company is
// beyond doubt the one the register means: a name that could be two businesses ("Rolls Royce" with a description of "motor cars") has no entry, and nor does any small private company.
// Anything without an entry keeps its lettered badge. To add one: add the key and the company's own website below, run the script, and check the picture.

import { LOGO_FILES } from "./companyLogoFiles.js";
import { FOUND } from "./companyDomainsFound.js";

export const COMPANY_DOMAINS = {
  alphabet: "google.com", amazon: "amazon.com", microsoft: "microsoft.com", apple: "apple.com", nvidia: "nvidia.com", unilever: "unilever.com", astrazeneca: "astrazeneca.com",
  shell: "shell.com", "royal dutch shell": "shell.com", diageo: "diageo.com", hsbc: "hsbc.com", "meta platforms": "meta.com", "rio tinto": "riotinto.com", visa: "visa.com",
  aviva: "aviva.com", broadcom: "broadcom.com", "legal and general": "landg.com", asml: "asml.com", bhp: "bhp.com", siemens: "siemens.com",
  "thermo fisher scientific": "www.thermofisher.com", barclays: "barclays.com", bp: "www.bp.com", "british american tobacco": "bat.com", experian: "experianplc.com",
  "goldman sachs": "goldmansachs.com", "jpmorgan chase and": "jpmorganchase.com", jpmorgan: "jpmorgan.com", natwest: "natwestgroup.com", next: "next.co.uk",
  persimmon: "persimmonhomes.com", roche: "roche.com", "standard chartered": "sc.com", "banco santander": "santander.com", bt: "bt.com", citigroup: "citigroup.com",
  "eli lilly": "lilly.com", "ge vernova": "gevernova.com", halma: "halma.com", imi: "imiplc.com", "imperial brands": "imperialbrandsplc.com", "intuitive surgical": "intuitive.com",
  "jardine matheson": "jardines.com", "johnson and johnson": "jnj.com", "l oreal": "www.loreal.com", linde: "linde.com", "marks and spencer": "marksandspencer.com",
  mastercard: "mastercard.com", nestle: "nestle.com", prudential: "prudentialplc.com", safran: "www.safran-group.com", sse: "sse.com",
  "taiwan semiconductor manufacturing": "www.tsmc.com", tencent: "tencent.com", "toronto dominion bank": "td.com", ubs: "ubs.com", "waste management": "wm.com", "3i": "3i.com",
  "3i infrastructure": "3i-infrastructure.com", accenture: "accenture.com", aia: "www.aia.com", amphenol: "amphenol.com", "assa abloy": "assaabloy.com",
  "berkshire hathaway": "www.berkshirehathaway.com", "bnp paribas": "bnpparibas.com", booking: "booking.com", brambles: "brambles.com",
  "canadian pacific kansas city": "cpkcr.com", centrica: "centrica.com", chevron: "chevron.com", "croda international": "croda.com", currys: "currys.co.uk",
  "emerson electric": "emerson.com", "freeport mcmoran": "www.fcx.com", "general electric": "ge.com", glaxosmithkline: "gsk.com", gsk: "gsk.com",
  "great portland estates": "gpe.co.uk", "hca healthcare": "www.hcahealthcare.com", "home depot": "homedepot.com", "honeywell international": "honeywell.com", informa: "informa.com",
  intertek: "intertek.com", "j sainsbury": "www.sainsburys.co.uk", "land securities": "landsec.com", "lloyds banking": "lloydsbankinggroup.com", "londonmetric property": "www.londonmetric.com",
  "m and g": "mandg.com", "national grid": "www.nationalgrid.com", novartis: "novartis.com", "novo nordisk as": "novonordisk.com", ocado: "ocadogroup.com",
  "primary health properties": "phpgroup.co.uk", relx: "relx.com", "rit capital partners": "ritcap.com", "royal bank of canada": "rbc.com", rtx: "rtx.com", sage: "sage.com",
  "schneider electric": "se.com", segro: "www.segro.com", servicenow: "servicenow.com", "smith and nephew": "smith-nephew.com", "space exploration technologies": "spacex.com",
  "supermarket income reit": "supermarketincomereit.com", "trane technologies": "tranetechnologies.com", netflix: "netflix.com", starbucks: "starbucks.com", oracle: "oracle.com",
  "oxford instruments": "oxinst.com", "oxford nanopore": "nanoporetech.com", "kraft heinz": "kraftheinz.com", "hermes international": "hermes.com", "northern trust": "northerntrust.com",
  lazard: "lazard.com", thales: "thalesgroup.com", vinci: "vinci.com", abb: "abb.com", "cadence design systems": "www.cadence.com", infineon: "infineon.com", victrex: "victrex.com",
  prysmian: "www.prysmian.com", vivendi: "vivendi.com",
};

// Keys that must never get a picture, because the same name is two different businesses (the register's "Rolls Royce" can be the aero-engine maker or the motor-car maker).
// The finder (scripts/find-company-domains.mjs) leaves these out, and logoFor ignores any found for them.
// Also left out after a by-eye check of what Wikidata returned: "pure", "relay" and "eqt" each have more than one well-known business behind the name, and "taiwan semiconductor" found a small
// different company (taiwansemi.com), not the chipmaker (hand-written above as "taiwan semiconductor manufacturing").
export const NO_LOGO = new Set(["rolls royce", "pure", "relay", "eqt", "taiwan semiconductor"]);

export const logoSlug = (domain) => domain.replace(/[^a-z0-9]+/g, "-");

// The saved picture for a company, or null where there is none (no entry above, or the icon could not be saved).
export const domainFor = (key) => (NO_LOGO.has(key) ? null : COMPANY_DOMAINS[key] ?? FOUND.found[key] ?? null);

// What Wikidata calls the company ("British self-storage company"), kept by the finder with the website it found. Not every company has one.
export const describedAs = (key) => (NO_LOGO.has(key) ? null : FOUND.about?.[key] ?? null);

export function logoFor(key) {
  const domain = domainFor(key);
  const slug = domain ? logoSlug(domain) : null;
  return slug && LOGO_FILES[slug] ? `/logos/${slug}.${LOGO_FILES[slug]}` : null;
}
