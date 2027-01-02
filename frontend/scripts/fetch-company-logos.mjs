// Saves each company's own website icon into public/logos/ for every company listed in src/lib/companyLogos.js, in src/lib/payerLogos.js (who pays MPs), or found by
// scripts/find-company-domains.mjs. Run by the daily refresh, or by hand:
//   node scripts/fetch-company-logos.mjs
// An icon that cannot be fetched, or that is the service's stand-in for "no icon" (a 16-pixel globe), is reported and left out, never saved. Existing pictures are kept unless --refresh is given.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COMPANY_DOMAINS, NO_LOGO, logoSlug } from "../src/lib/companyLogos.js";
import { FOUND } from "../src/lib/companyDomainsFound.js";

function payerDomains() {
  const text = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "payerLogos.js"), "utf8");
  return [...text.slice(text.indexOf("PAYER_DOMAINS = ["), text.indexOf("\n];")).matchAll(/, "([a-z0-9.-]+\.[a-z]+)"\]/g)].map((m) => m[1]);
}

// The organisations ministers meet most (src/lib/orgLogos.js).
function orgDomains() {
  const text = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "orgLogos.js"), "utf8");
  return [...text.slice(text.indexOf("ORG_DOMAINS = ["), text.indexOf("\n];")).matchAll(/", "([a-z0-9.-]+\.[a-z]+)"\]/g)].map((m) => m[1]);
}

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "logos");
fs.mkdirSync(dir, { recursive: true });
const refresh = process.argv.includes("--refresh");
// The hand-written sites, then those scripts/find-company-domains.mjs found (hand-written ones win for the same company).
const foundOnly = Object.entries(FOUND.found).filter(([key]) => !COMPANY_DOMAINS[key] && !NO_LOGO.has(key)).map(([, domain]) => domain);
const domains = [...new Set([...Object.values(COMPANY_DOMAINS), ...payerDomains(), ...orgDomains(), ...foundOnly])];

// The picture's kind and width from its first bytes: a PNG keeps its width at bytes 16 to 19; a JPEG's is in its first "start of frame" marker.
function inspect(buf) {
  if (buf.length > 24 && buf[0] === 0x89 && buf.toString("latin1", 1, 4) === "PNG") return { ext: "png", width: buf.readUInt32BE(16) };
  if (buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { ext: "jpg", width: buf.readUInt16BE(i + 7) };
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  return { ext: null, width: 0 };
}

const have = () => fs.readdirSync(dir).filter((f) => /\.(png|jpg)$/.test(f));
const bad = [];
for (const domain of domains) {
  const slug = logoSlug(domain);
  if (!refresh && have().some((f) => f.replace(/\.(png|jpg)$/, "") === slug)) continue;
  try {
    const res = await fetch(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    const buf = Buffer.from(await res.arrayBuffer());
    const { ext, width } = inspect(buf);
    // Under 48 pixels it looks soft at the size it is shown; the service's stand-in for "no icon" is 16 pixels.
    if (!res.ok || !ext || width < 48) { bad.push(`${domain} (${res.status}, ${ext ?? "unknown"}, ${width}px)`); continue; }
    fs.writeFileSync(path.join(dir, `${slug}.${ext}`), buf);
    console.log(`saved ${domain} ${ext} ${width}px ${buf.length} bytes`);
  } catch (e) {
    bad.push(`${domain} (${e.message})`);
  }
  await new Promise((r) => setTimeout(r, 150));
}

// The list the page reads, so it knows which companies have a picture and what kind: written from what is actually in the folder.
const kinds = Object.fromEntries(have().filter((f) => domains.some((d) => f.startsWith(`${logoSlug(d)}.`))).map((f) => f.split(".")).sort((a, b) => a[0].localeCompare(b[0])));
fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "lib", "companyLogoFiles.js"), `// Written by scripts/fetch-company-logos.mjs: which saved company icons exist (public/logos/<slug>.<kind>). Do not edit by hand.\nexport const LOGO_FILES = ${JSON.stringify(kinds, null, 2)};\n`);
console.log(bad.length ? `Not saved: ${bad.join(", ")}` : "All saved.");
