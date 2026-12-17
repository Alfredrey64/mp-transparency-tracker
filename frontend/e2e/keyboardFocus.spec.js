import { test, expect } from "@playwright/test";

// Someone using only the keyboard has to be able to see where they are. Two things went wrong before: buttons that reset all their styling inline lost the focus ring, and a focused item
// could be left underneath the header or the bar that sticks below it. Each test tabs to a real example and checks it.
const settle = (page) => page.waitForFunction(() => !document.querySelector('img[src*="chamber.svg"], .dl-boot-hero, .ld-spin'), null, { timeout: 15000 }).catch(() => {});

async function tabTo(page, match, limit = 160) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press("Tab");
    if (await page.evaluate(match)) return true;
  }
  return false;
}

test("a button that resets its own styling still shows a focus ring", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.abort());
  await page.goto("/deprivation");
  await settle(page);
  await page.waitForTimeout(1200);
  expect(await tabTo(page, () => document.activeElement?.matches("button.ring-after-unset"))).toBe(true);
  const ring = await page.evaluate(() => { const cs = getComputedStyle(document.activeElement); return { style: cs.outlineStyle, width: parseFloat(cs.outlineWidth) }; });
  expect(ring.style).toBe("solid");
  expect(ring.width).toBeGreaterThanOrEqual(2);
});

test("an item reached by keyboard is not left under the sticky bars", async ({ page }) => {
  await page.route("**/127.0.0.1:54321/**", (r) => r.abort());
  await page.goto("/housing");
  await settle(page);
  await page.waitForTimeout(1200);
  await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" });
  const covered = [];
  for (let i = 0; i < 130; i++) {
    await page.keyboard.press("Tab");
    await page.waitForTimeout(30);
    const hit = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el?.matches("button.ons-chip, select, a, button")) return null;
      const r = el.getBoundingClientRect();
      if (!r.width || r.width < 20) return null;
      const top = document.elementFromPoint(Math.min(innerWidth - 1, r.left + r.width / 2), Math.min(innerHeight - 1, Math.max(0, r.top + r.height / 2)));
      return top && !(el.contains(top) || top.contains(el)) ? `${el.tagName}.${el.className} under ${top.tagName}.${top.className}` : null;
    });
    if (hit) covered.push(hit);
  }
  expect(covered).toEqual([]);
});
