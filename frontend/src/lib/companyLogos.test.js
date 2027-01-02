import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COMPANY_DOMAINS, NO_LOGO, logoFor, logoSlug } from "./companyLogos";
import { FOUND } from "./companyDomainsFound";
import { LOGO_FILES } from "./companyLogoFiles";
import { PAYER_DOMAINS, payerLogo } from "./payerLogos";
import { ORG_DOMAINS, ORG_FILES, orgLogo } from "./orgLogos";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "logos");

describe("company logos", () => {
  it("every listed picture exists on this site, so none can 404", () => {
    for (const [slug, ext] of Object.entries(LOGO_FILES)) expect(fs.existsSync(path.join(dir, `${slug}.${ext}`)), slug).toBe(true);
  });

  it("only maps companies and payers to a website, and every saved file belongs to one of them", () => {
    const found = Object.entries(FOUND.found).filter(([k]) => !NO_LOGO.has(k)).map(([, d]) => d);
    const payers = PAYER_DOMAINS.map(([, d]) => d);
    const orgs = ORG_DOMAINS.map(([, d]) => d);
    const slugs = new Set([...Object.values(COMPANY_DOMAINS), ...payers, ...orgs, ...found].map(logoSlug));
    for (const slug of Object.keys(LOGO_FILES)) expect(slugs.has(slug), slug).toBe(true);
    for (const d of [...Object.values(COMPANY_DOMAINS), ...payers, ...found]) expect(d).toMatch(/^[a-z0-9.-]+\.[a-z]+$/);
  });

  it("every company with a found website and a description has a sensible one, and none is kept for a blocked company", () => {
    for (const [k, d] of Object.entries(FOUND.about)) { expect(FOUND.found[k], k).toBeTruthy(); expect(d.length).toBeGreaterThan(3); }
    for (const k of NO_LOGO) expect(FOUND.found[k], k).toBeUndefined();
  });

  it("gives an address for a company with a saved icon and none for one without", () => {
    expect(logoFor("barclays")).toBe("/logos/barclays-com.png");
    expect(logoFor("rolls royce")).toBeNull();
    expect(logoFor("not a company")).toBeNull();
  });

  // the script that saves the icons reads the payers' websites from the file's text, so each entry has to stay in the shape it looks for
  it("lets the icon script read every payer's website", () => {
    const text = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "payerLogos.js"), "utf8");
    const read = [...text.slice(text.indexOf("PAYER_DOMAINS = ["), text.indexOf("\n];")).matchAll(/, "([a-z0-9.-]+\.[a-z]+)"\]/g)].map((m) => m[1]);
    expect(read).toEqual(PAYER_DOMAINS.map(([, d]) => d));
  });

  it("gives a payer a picture only where one is certain", () => {
    expect(payerLogo("GB News Ltd")).toEqual({ kind: "logo", src: "/logos/gbnews-com.png" });
    expect(payerLogo("Man Capital LLP")).toBeNull();
    expect(payerLogo("")).toBeNull();
  });

  it("lets the icon script read every organisation's website, and has the files it names", () => {
    const text = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "orgLogos.js"), "utf8");
    const read = [...text.slice(text.indexOf("ORG_DOMAINS = ["), text.indexOf("\n];")).matchAll(/", "([a-z0-9.-]+\.[a-z]+)"\]/g)].map((m) => m[1]);
    expect(read).toEqual(ORG_DOMAINS.map(([, d]) => d));
    for (const src of Object.values(ORG_FILES)) expect(fs.existsSync(path.join(dir, "..", src)), src).toBe(true);
    expect(orgLogo("BBC")).toBe("/logos/bbc-co-uk.png");
    expect(orgLogo("Nobody In Particular")).toBeNull();
  });

  it("keeps most of the best-known companies' icons", () => {
    const have = Object.keys(COMPANY_DOMAINS).filter((k) => logoFor(k));
    expect(have.length).toBeGreaterThan(80);
  });
});
