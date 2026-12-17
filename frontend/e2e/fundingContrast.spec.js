import { test, expect } from "@playwright/test";

// Measures the colour of every piece of text on each funding service, in both themes, against the solid colour behind it. Small text needs 4.5 to 1, big or bold-and-large text 3 to 1.
// (The accessibility scan in axe.spec.js skips text it cannot measure, which is how pale blue figures on a dark card went unnoticed.)
for (const theme of ["light", "dark"]) {
  test(`every funding service's text is readable in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem("simple-politics-theme-choice", t), theme);
    await page.route("**/127.0.0.1:54321/**", (r) => r.abort());
    await page.goto("/fundingFlow");
    const tiles = page.locator('[aria-label="Pick where the money is going"] button');
    await tiles.first().waitFor({ state: "attached" });
    const n = await tiles.count();
    const failures = [];
    for (let i = 0; i < n; i++) {
      await tiles.nth(i).click({ force: true });
      await page.addStyleTag({ content: "*{animation:none!important;transition:none!important;opacity:1!important}" });
      await page.waitForTimeout(300);
      const low = await page.evaluate(() => {
        const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
        const parse = (s) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = s; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
        const bgOf = (el) => { let e = el; while (e) { const cs = getComputedStyle(e); if (cs.backgroundImage !== "none") return null; const m = parse(cs.backgroundColor); if (m.length >= 3 && (m[3] ?? 1) > 0.9) return m.slice(0, 3); e = e.parentElement; } return null; };
        const out = [];
        const w = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
        let t;
        while ((t = w.nextNode())) {
          if (!t.nodeValue.trim()) continue;
          const el = t.parentElement;
          if (!el || el.closest("svg, script, style, [aria-hidden=true]")) continue;
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          if (cs.visibility === "hidden" || cs.display === "none" || r.width < 2 || r.height < 2) continue;
          const bg = bgOf(el);
          const fg = parse(cs.color);
          if (!bg || fg.length < 3) continue;
          const [x, y] = [lum(fg.slice(0, 3)), lum(bg)];
          const ratio = (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
          const size = parseFloat(cs.fontSize);
          const need = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700) ? 3 : 4.5;
          if (ratio < need) out.push(`${ratio.toFixed(2)} ${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${t.nodeValue.trim().slice(0, 28)}"`);
        }
        return out;
      });
      if (low.length) failures.push(`service ${i}: ${[...new Set(low)].slice(0, 4).join("; ")}`);
    }
    expect(failures).toEqual([]);
  });
}
