// Güvenlik: 404 sayfasının yönlendirmesi, yerel sunucu, içerik güvenlik politikası.
import { test, expect } from "@playwright/test";
import { networkInterfaces } from "node:os";
import { connect } from "node:net";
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

/* --- Yerel sunucu ----------------------------------------------------------- */
test.describe("yerel sunucu", () => {
  test("yalnız sitenin dosyalarını verir", async ({ request }) => {
    for (const yol of ["", "index.html", "robots.txt", "urun/kadife-fon.html", "assets/js/config.js"]) expect((await request.get(yol)).status(), yol).toBe(200);
    for (const yol of [".git/config", ".gitignore", "belgeler/ONAYLAR.md", "BELGELER/ONAYLAR.md", "belgeler./ONAYLAR.md", "package.json", "README.md", "tests/yardimci.mjs",
      "node_modules/@playwright/test/package.json", "assets/%2e%2e/.git/config", "assets/..%2f.git/config", "assets/..%5c.git%5cconfig", "assets/%2e%2e%5cpackage.json"]) {
      expect((await request.get(yol)).status(), yol).toBe(404);
    }
  });

  test("ağ adresinden bağlanılamaz", async ({ baseURL }) => {
    const adres = Object.values(networkInterfaces()).flat().find(a => a.family === "IPv4" && !a.internal)?.address;
    test.skip(!adres, "ağ bağlantısı yok");
    const port = Number(new URL(baseURL).port);
    const acildi = await new Promise(bitir => {
      const s = connect({ host: adres, port, timeout: 1500 });
      s.on("connect", () => { s.destroy(); bitir(true); });
      s.on("error", () => bitir(false));
      s.on("timeout", () => { s.destroy(); bitir(false); });
    });
    expect(acildi).toBe(false);
  });
});
