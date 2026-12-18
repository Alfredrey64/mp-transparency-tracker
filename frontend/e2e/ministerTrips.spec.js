import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { createRequire } from "node:module";

// A minister's own profile has a "Trips abroad" card: each trip they reported, why they went in plain words, how they got there, and who else was there, with sharp pictures. The member is a real
// minister from the saved data and the profile's answers are made up here; the trips are read from the saved trips file.
const AXE = fs.readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const ministers = JSON.parse(fs.readFileSync("src/data/ministersInterests.json", "utf8")).ministers;
const faces = ministers.filter((m) => String(m.house) === "1").map((m) => ({ id: +m.id, parliament_member_id: +m.id, name: m.name, party: m.party, party_colour: m.colour, constituency: "Testford", thumbnail_url: `/portraits/${m.id}.webp` }));
const me = faces.find((m) => m.name === "Yvette Cooper");
const trips = JSON.parse(fs.readFileSync("src/data/ministerialTravel.json", "utf8")).trips.filter((t) => t[1] === "Yvette Cooper");

async function open(page) {
  await page.route("**/127.0.0.1:54321/**", (route) => {
    const request = route.request();
    const url = decodeURIComponent(request.url());
    const one = /pgrst\.object/.test(request.headers().accept ?? "");
    let body = [];
    if (url.includes("/politicians")) {
      const names = [...url.matchAll(/name\.ilike\.\*([^,)]+)/g)].map((m) => m[1].replace(/\+/g, " ").toLowerCase());
      body = one ? me : names.length ? faces.filter((f) => names.some((n) => f.name.toLowerCase().endsWith(n))) : [me];
    }
    return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*", "content-range": "0-0/1" }, body: JSON.stringify(body) });
  });
  await page.goto(`/mp/${me.id}`);
}

test("a minister's profile lists their trips abroad with why, how and who, and sharp faces", async ({ page }) => {
  await page.setViewportSize({ width: Number(process.env.TRIPS_W) || 1280, height: 1000 });
  if (process.env.TRIPS_THEME) await page.addInitScript((t) => localStorage.setItem("simple-politics-theme-choice", t), process.env.TRIPS_THEME);
  await open(page);
  const card = page.locator(".glow", { hasText: "Trips abroad" }).first();
  await expect(card).toBeVisible({ timeout: 30000 });
  await expect(card).toContainText(`${trips.length} trips abroad`);
  const first = card.locator(".mtb-trip").first();
  await expect(first.locator(".tdet-why dt")).toHaveText("Why they went");
  await expect(first.locator(".tdet-how dt")).toHaveText("How they got there");
  await expect(first.locator(".tdet-who dt")).toHaveText("Who went");
  await expect(first.locator(".tdet-person").first()).toContainText("Yvette Cooper");
  // faces: the sharpest copy kept on this site, never Parliament's small thumbnail
  await expect(card.locator(".tdet-face img").first()).toHaveAttribute("src", /\/portraits\/hq\//, { timeout: 15000 });
  if (process.env.TRIPS_SHOT) { await card.scrollIntoViewIfNeeded(); await page.waitForTimeout(1500); await card.screenshot({ path: process.env.TRIPS_SHOT }); }
});

test("the trips page marks the chosen minister's row clearly", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "[]" }));
  await page.goto("/ministerialMeetings");
  await page.getByText("Trips abroad", { exact: true }).first().click();
  const row = page.locator(".mm-filterlist button", { hasText: "Yvette Cooper" }).first();
  await row.scrollIntoViewIfNeeded();
  await row.click();
  await expect(row).toHaveAttribute("aria-pressed", "true");
  const look = await row.evaluate((el) => { const cs = getComputedStyle(el); return { edge: parseFloat(cs.borderLeftWidth), fill: cs.backgroundColor }; });
  expect(look.edge).toBeGreaterThanOrEqual(4);
  expect(look.fill).not.toBe("rgba(0, 0, 0, 0)");
});

for (const theme of ["light", "dark"]) {
  test(`the Trips abroad card passes the accessibility scan in ${theme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 1000 });
    await page.addInitScript((t) => localStorage.setItem("simple-politics-theme-choice", t), theme);
    await open(page);
    const card = page.locator(".glow", { hasText: "Trips abroad" }).first();
    await expect(card).toBeVisible({ timeout: 30000 });
    await expect(card.locator(".tdet-face img").first()).toBeVisible({ timeout: 15000 });
    await page.addScriptTag({ content: AXE });
    const found = await page.evaluate(async () => (await window.axe.run(".mtb-trip", { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(", ")}`));
    expect(found).toEqual([]);
  });
}
