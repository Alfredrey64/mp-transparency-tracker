import { describe, it, expect } from "vitest";
import fs from "node:fs";

// The marks that show this site is Alfred Reynolds's work. Each one is kept in a different place, so a copy that strips the visible byline still carries the others: the page's HTML (a comment and two
// meta tags, present in every pre-built page), the browser console, a line only a screen reader or a view-source reads on the methodology page, the footer, the terms and the about page, the
// LICENSE file and the package files. If one of these tests fails, something that protects the site's ownership was removed: put it back, or ask the owner before changing it.
const read = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");

describe("ownership marks", () => {
  it("the page's HTML carries the authorship comment and the author and copyright tags", () => {
    const html = read("../index.html");
    expect(html).toMatch(/designed and built by Alfred Reynolds/);
    expect(html).toMatch(/it\s+isn't theirs/);
    expect(html).toMatch(/<meta name="author" content="Alfred Reynolds"/);
    expect(html).toMatch(/<meta name="copyright" content="© 2026 Alfred Reynolds/);
  });
  it("the console prints the authorship line", () => {
    expect(read("./App.jsx")).toMatch(/Designed and built by Alfred Reynolds\./);
  });
  it("the methodology page keeps its hidden originality line", () => {
    expect(read("./components/Methodology.jsx")).toMatch(/designed and built by Alfred Reynolds\. This page and its methodology are original/);
  });
  it("the footer shows the copyright line on every page", () => {
    expect(read("./components/SiteFooter.jsx")).toMatch(/© 2026 Alfred Reynolds\. All rights reserved\./);
  });
  it("the terms and the about page say who owns the site", () => {
    expect(read("./components/TermsConditions.jsx")).toMatch(/All rights are reserved/);
    expect(read("./components/TermsConditions.jsx")).toMatch(/Who owns this site/);
    expect(read("./components/About.jsx")).toMatch(/© 2026 Alfred Reynolds, all rights reserved/);
  });
  it("the repository is all rights reserved, not under an open licence", () => {
    expect(read("../../LICENSE")).toMatch(/All rights reserved/);
    for (const f of ["../../package.json", "../package.json"]) {
      const pkg = JSON.parse(read(f));
      expect(pkg.license, f).toBe("UNLICENSED");
      expect(pkg.author, f).toBe("Alfred Reynolds");
    }
  });
});
