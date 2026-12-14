// @vitest-environment node
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fetchMps, mpEntries, mpLinks, sitemapWith, FEWEST_MPS } from "./mp-pages.mjs";
import { prerenderMps, render } from "./prerender.mjs";
import { SITE } from "./build-seo-pages.mjs";

const TEMPLATE = `<html><head><title>Domesday Live</title><meta name="description" content="x" /><link rel="canonical" href="${SITE}/" />
<meta property="og:title" content="x" /><meta property="og:description" content="x" /><meta property="og:url" content="${SITE}/" /><meta property="og:image" content="${SITE}/og-image.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" /><meta name="twitter:title" content="x" /><meta name="twitter:description" content="x" /><meta name="twitter:image" content="x" /></head><body><div id="root"></div></body></html>`;
const rows = (n) => Array.from({ length: n }, (_, i) => ({ id: i + 1, name: `Member ${i + 1}`, party: "Labour", constituency: `Seat ${i + 1}`, parliament_member_id: 100 + i }));

describe("the MPs' own pages", () => {
  it("say who the page is about, point at their own address and show their photograph", () => {
    const [entry] = mpEntries([{ id: 7, name: "Ada O'Neil & Co", party: "Independent", constituency: "Ynys <Môn>", parliament_member_id: 172 }, ...rows(FEWEST_MPS)]);
    const html = render(TEMPLATE, entry);
    expect(html).toContain("<title>Ada O'Neil &amp; Co, MP for Ynys &lt;Môn&gt; | Domesday Live</title>");
    expect(html).toContain(`<link rel="canonical" href="${SITE}/mp/7" />`);
    expect(html).toContain('property="og:image" content="https://members-api.parliament.uk/api/Members/172/Portrait?cropType=OneOne"');
    expect(html).toContain('name="twitter:card" content="summary"');
    expect(html).not.toContain("og:image:width");
    expect(html).toContain('data-path="/mp/7"');
  });

  it("carry Parliament's biography, dated, with the way to contact the MP", () => {
    const bio = "Ada <b> is the Labour MP for Testford, and has been an MP continually since 7 May 2015. \r\nShe currently undertakes the role of Whip.";
    const [entry] = mpEntries([{ id: 7, name: "Ada", constituency: "Testford", parliament_member_id: 172, biography: bio }, ...rows(FEWEST_MPS)], "2026-12-14");
    const html = render(TEMPLATE, entry);
    expect(html).toContain("<p>Ada &lt;b&gt; is the Labour MP for Testford, and has been an MP continually since 7 May 2015. She currently undertakes the role of Whip.</p>");
    expect(html).toContain('href="https://members.parliament.uk/member/172/contact"');
    expect(html).toContain("14 December 2026.</p>");
  });

  it("say what they can without a biography, and then claim no date for it", () => {
    const [entry] = mpEntries([{ id: 7, name: "Ada", constituency: "Testford", parliament_member_id: 172, biography: null }, ...rows(FEWEST_MPS)], "2026-12-14");
    expect(entry.lead).toBe(entry.description);
    expect(entry.bodyHtml).not.toContain("records,");
    expect(entry.bodyHtml).not.toContain("<p>");
  });

  it("are all linked from the list page, in order of name", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mp-"));
    fs.mkdirSync(path.join(dir, "list"));
    fs.writeFileSync(path.join(dir, "list", "index.html"), render(TEMPLATE, { path: "/list", title: "List", description: "All", heading: "List", bodyHtml: "<p>why</p>" }));
    const entries = mpEntries([{ id: 1, name: "Zed $& Last" }, { id: 2, name: "Amy First" }, ...rows(FEWEST_MPS)]);
    prerenderMps(dir, TEMPLATE, entries, "2026-12-14");
    const html = fs.readFileSync(path.join(dir, "list", "index.html"), "utf8");
    expect(html.match(/href="\/mp\/\d+"/g)).toHaveLength(FEWEST_MPS + 2);
    // Inside the opening text's box, so it is styled with it and hidden with it.
    expect(html).toContain('<p>why</p><details><summary>Every MP, by name</summary>');
    expect(html).toContain('Zed $&amp; Last</a></li></ul></details></div></div><script src="/pre.js">');
    expect(mpLinks(entries).indexOf("Amy First")).toBeLessThan(mpLinks(entries).indexOf("Zed"));
  });

  it("are not written from a list that is plainly short or too long", () => {
    expect(() => mpEntries(rows(FEWEST_MPS - 1))).toThrow(/expected/);
    expect(() => mpEntries(rows(900))).toThrow(/expected/);
    expect(mpEntries(rows(650))).toHaveLength(650);
  });

  it("are written where the address will look for them and listed in the sitemap", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mp-"));
    fs.writeFileSync(path.join(dir, "sitemap.xml"), "<urlset>\n</urlset>\n");
    expect(prerenderMps(dir, TEMPLATE, mpEntries(rows(650)), "2026-12-14")).toBe(650);
    expect(fs.readFileSync(path.join(dir, "mp", "650", "index.html"), "utf8")).toContain("Member 650, MP for Seat 650");
    const xml = fs.readFileSync(path.join(dir, "sitemap.xml"), "utf8");
    expect(xml.match(/\/mp\/\d+<\/loc>/g)).toHaveLength(650);
    expect(xml.trim().endsWith("</urlset>")).toBe(true);
    expect(sitemapWith("<urlset></urlset>", [], "2026-12-14")).toContain("</urlset>");
  });

  it("try the data service again before giving up, and give up without an address", async () => {
    let calls = 0;
    const flaky = async () => { calls += 1; return calls < 3 ? { ok: false, status: 503 } : { ok: true, json: async () => rows(1) }; };
    expect(await fetchMps({ url: "https://x", key: "k", fetcher: flaky, wait: 0 })).toHaveLength(1);
    expect(calls).toBe(3);
    await expect(fetchMps({ url: "", key: "" })).rejects.toThrow(/no data service/);
    await expect(fetchMps({ url: "https://x", key: "k", tries: 2, wait: 0, fetcher: async () => ({ ok: true, json: async () => ({ message: "no" }) }) })).rejects.toThrow(/not a list/);
  });
});
