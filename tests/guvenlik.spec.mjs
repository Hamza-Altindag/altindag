// Güvenlik: 404 sayfasının yönlendirmesi, yerel sunucu, içerik güvenlik politikası.
import { test, expect } from "@playwright/test";
import { uret } from "../araclar/sayfalari-uret.mjs";

/* --- 404 sayfası ----------------------------------------------------------- */
test.describe("404 sayfası", () => {
  test("adresin başındaki yabancı alan adı ziyaretçiyi siteden çıkarmaz", async ({ page, baseURL }) => {
    const disari = [];
    page.on("request", r => { if (!r.url().startsWith(baseURL)) disari.push(r.url()); });
    for (const yol of ["//baska-site.test/urun/x.html", "//baska-site.test/a/urun/x.html", "/\\baska-site.test/urun/x.html"]) {
      await page.goto(baseURL.replace(/\/$/, "") + yol);
      await page.waitForTimeout(400);
      expect(page.url().startsWith(baseURL), `${yol} → ${page.url()}`).toBe(true);
    }
    expect(disari).toEqual([]);
  });

  test("iç içe adreste stil, menü ve bağlantılar çalışır", async ({ page, baseURL }) => {
    for (const yol of ["olmayan.html", "olmayan/klasor/sayfa.html", "urun/"]) {
      const yanit = await page.goto(yol);
      expect(yanit.status(), yol).toBe(404);
      await expect(page.locator("header.ust"), yol).toBeVisible();
      await expect(page.locator("h1"), yol).toHaveText("Bu sayfayı bulamadık");
      const s = await page.evaluate(() => ({ font: getComputedStyle(document.body).fontFamily, ana: document.querySelector("main a.btn").href, menu: document.querySelector('.ana-nav a[href="iletisim.html"]').href }));
      expect(s.font, yol).toContain("Inter");
      expect(s.ana, yol).toBe(baseURL + "index.html");
      expect(s.menu, yol).toBe(baseURL + "iletisim.html");
    }
  });

  test("site bir alt klasörde yayınlanırsa kök adres ona göre yazılır", () => {
    expect(uret({ ayar: { siteAdresi: "" } })["404.html"]).toContain('<base href="/">');
    expect(uret({ ayar: { siteAdresi: "https://ornek.github.io/altindag/" } })["404.html"]).toContain('<base href="/altindag/">');
  });
});
