import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { COMPANY_DOMAINS, logoFor, logoSlug } from "./companyLogos";
import { LOGO_FILES } from "./companyLogoFiles";

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "public", "logos");

describe("company logos", () => {
  it("every listed picture exists on this site, so none can 404", () => {
    for (const [slug, ext] of Object.entries(LOGO_FILES)) expect(fs.existsSync(path.join(dir, `${slug}.${ext}`)), slug).toBe(true);
  });

  it("only maps companies to a website, and every saved file belongs to one of them", () => {
    const slugs = new Set(Object.values(COMPANY_DOMAINS).map(logoSlug));
    for (const slug of Object.keys(LOGO_FILES)) expect(slugs.has(slug), slug).toBe(true);
    for (const d of Object.values(COMPANY_DOMAINS)) expect(d).toMatch(/^[a-z0-9.-]+\.[a-z]+$/);
  });

  it("gives an address for a company with a saved icon and none for one without", () => {
    expect(logoFor("barclays")).toBe("/logos/barclays-com.png");
    expect(logoFor("rolls royce")).toBeNull();
    expect(logoFor("not a company")).toBeNull();
  });

  it("keeps most of the best-known companies' icons", () => {
    const have = Object.keys(COMPANY_DOMAINS).filter((k) => logoFor(k));
    expect(have.length).toBeGreaterThan(80);
  });
});
