import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { createRequire } from "node:module";

const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const axeIn = (page, selector) => page.evaluate(async ([src, sel]) => { (0, eval)(src); const r = await window.axe.run(document.querySelector(sel) ?? document, { runOnly: ["wcag2a", "wcag2aa"] }); return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`); }, [AXE, selector]);

// A peer's profile lists the votes they cast on a bill in an area where they declare an interest, from the saved register and the saved record of each vote. Only the list of bills
// is answered here (with two made-up government bills); the peer's own files are the real ones, so the peer is checked to be in them first and the test skips if they are not.
const PEER = 3680;
const BILLS = ["Railways Bill", "Cyber Security and Resilience (Network and Information Systems) Bill", "Financial Services and Markets Bill [HL]", "Social Housing Bill [HL]", "Health Bill"].map((short_title, i) => ({ bill_id: 900 + i, short_title, long_title: "A Bill to make provision about the running of the railways; and for connected purposes", sponsoring_department: "Department for Transport", current_stage: "Committee stage", current_house: "Lords" }));

test("a peer's profile flags votes on subjects they declare an interest in, and says what that does not mean", async ({ page }) => {
  const saved = JSON.parse(fs.readFileSync("src/data/lordsPeerVotes.json", "utf8"));
  test.skip(!saved.v[String(PEER)], "the peer is no longer in the saved votes");
  const PEER_ROW = { id: PEER, name: "Lord Carter of Coles", party: "Labour", party_colour: "E4003B", peerage_type: "Life peer", membership_start_date: "2004-01-01", thumbnail_url: null, government_role: null };
  await page.route("**/127.0.0.1:54321/**", (r) => {
    const url = r.request().url();
    const body = url.includes("/bills") ? BILLS : url.includes("/peers") ? [PEER_ROW] : [];
    return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(body) });
  });
  await page.goto(`/#/lords/${PEER}`);
  const card = page.getByText("Votes on subjects they declare an interest in");
  await expect(card).toBeVisible({ timeout: 20000 });
  const flags = page.locator(".vf-flag");
  expect(await flags.count()).toBeGreaterThan(0);
  await expect(flags.first()).toContainText("not a finding that the vote was influenced");
  await expect(flags.first()).toContainText("What the bill would do");
  expect(await axeIn(page, ".vf-bill"), "axe, flag open").toEqual([]);
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  expect(await axeIn(page, ".vf-bill"), "axe, dark").toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), "no sideways scroll").toBe(true);
});
