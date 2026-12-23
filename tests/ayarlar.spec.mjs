// config.js ayarları: bir ayar değişince sitenin bütün sayfaları ona uymalı.
import { test, expect } from "@playwright/test";
import { uret } from "../araclar/sayfalari-uret.mjs";

test.describe("keşif kapalıyken", () => {
  test("hiçbir sayfada keşif yazısı görünmez", async ({ page }) => {
    // gerçek config.js, yalnız kesif.aktif değiştirilmiş
    await page.route("**/assets/js/config.js", async (r) => {
      const yanit = await r.fetch();
      r.fulfill({ response: yanit, body: await yanit.text() + "\nwindow.ALTINDAG_CONFIG.kesif.aktif = false;\n" });
    });
    for (const adres of ["index.html", "urunler.html", "katalog.html?kat=perde", "urun/kadife-fon.html", "urun/duz-stor.html", "urun/pelus-kislik.html", "hakkimizda.html", "iletisim.html", "favoriler.html", "404.html"]) {
      await page.goto(adres);
      await page.waitForLoadState("load");
      const kalan = await page.evaluate(() => document.body.innerText.match(/[^\n]*keşif[^\n]*/gi) || []);
      expect(kalan, adres).toEqual([]);
    }
    // düğme, kart, form ve ürün sayfasındaki bağlantı
    await page.goto("iletisim.html");
    await expect(page.locator("#kesif")).toBeHidden();
    await page.goto("urun/kadife-fon.html");
    await expect(page.locator("#bilgiAl")).toBeVisible();
    await expect(page.locator(".kesif-link")).toHaveCount(0);
    await page.goto("index.html");
    await expect(page.locator("#heroKesif")).toHaveText("Hakkımızda");
    await expect(page.locator("#heroKesif")).toHaveAttribute("href", "hakkimizda.html");
    await expect(page.locator("#kesifKart")).toBeHidden();
    // hızlı yardım: ölçü ve hakkımızda cevapları
    await page.click(".cb-ac");
    for (const soru of ["perde ölçüsü nasıl alınır", "mağazanız hakkında bilgi"]) {
      const once = await page.locator(".cb-mesaj.bot").count();
      await page.fill("#cbInput", soru);
      await page.press("#cbInput", "Enter");
      await expect.poll(() => page.locator(".cb-mesaj.bot").count()).toBeGreaterThan(once + 2);
    }
    await expect(page.locator("#cbAkis")).not.toContainText(/keşif/i);
  });

  test("üretilen sayfalarda da kalmaz", () => {
    const cikti = uret({ ayar: { kesif: { aktif: false } } });
    const urunler = Object.entries(cikti).filter(([y]) => y.startsWith("urun/"));
    expect(urunler.length).toBe(111);
    for (const [yol, html] of urunler) expect(html, yol).not.toMatch(/keşif/i);
    expect(cikti["hakkimizda.html"]).toContain("<div data-kesif hidden><b>Ücretsiz keşif");
    expect(cikti["iletisim.html"]).toContain('id="kesif" data-kesif hidden>');
    // açılınca gizlilik kalkar
    expect(uret()["hakkimizda.html"]).toContain("<div data-kesif><b>Ücretsiz keşif");
  });
});

test("keşif formu: yalnız boşluk yazılmış ilçe gönderilmez", async ({ page }) => {
  await page.goto("iletisim.html");
  await page.evaluate(() => { window.acilan = null; window.open = (u) => { window.acilan = u; return null; }; });
  const yarin = await page.locator('[name="gun"]').getAttribute("min");
  await page.fill('[name="ilce"]', "    ");
  await page.selectOption('[name="saat"]', { index: 1 });
  await page.fill('[name="gun"]', yarin);
  await page.click('#kesifForm button[type="submit"]');
  expect(await page.evaluate(() => window.acilan)).toBeNull();
  await expect(page.locator("#kesifSonuc")).toBeHidden();
  await page.fill('[name="ilce"]', "Merkez");
  await page.click('#kesifForm button[type="submit"]');
  expect(decodeURIComponent(await page.evaluate(() => window.acilan))).toContain("İlçe / mahalle: Merkez");
});
