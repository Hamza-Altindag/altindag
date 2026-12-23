// Güvenlik: 404 sayfasının yönlendirmesi, yerel sunucu, içerik güvenlik politikası.
import { test, expect } from "@playwright/test";
import { networkInterfaces } from "node:os";
import { connect } from "node:net";
import { uret } from "../araclar/sayfalari-uret.mjs";
import { SAYFALAR, ac } from "./yardimci.mjs";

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

/* --- İçerik güvenlik politikası (CSP) ----------------------------------------- */
test.describe("içerik güvenlik politikası", () => {
  // tarayıcının engellediği her şeyi topla
  const ihlalleriTopla = (page) => page.addInitScript(() => {
    window.ihlaller = [];
    document.addEventListener("securitypolicyviolation", (e) => window.ihlaller.push(`${e.effectiveDirective}: ${e.blockedURI} ${e.sourceFile || ""}:${e.lineNumber}`));
  });

  test("üretilen her sayfada, betiklerden önce yazılı; satır içi betik yok", () => {
    const sayfalar = Object.entries(uret()).filter(([y]) => y.endsWith(".html"));
    expect(sayfalar.length).toBe(119);
    for (const [yol, html] of sayfalar) {
      const yer = html.indexOf('<meta http-equiv="Content-Security-Policy"');
      expect(yer, yol).toBeGreaterThan(0);
      expect(yer, yol).toBeLessThan(html.search(/<script|<link|<base/));
      const betikler = html.match(/<script[^>]*>/g).filter(b => !b.includes(' src="assets/js/') && !b.includes("application/ld+json"));
      expect(betikler, yol).toEqual([]);
      expect(html, yol).not.toMatch(/<[^>]+\son[a-z]+=/i);
    }
  });

  for (const [ad, adres, ayar] of SAYFALAR) {
    test(`site kendi politikasına takılmaz: ${ad}`, async ({ page }) => {
      await ihlalleriTopla(page);
      await ac(page, adres, ayar);
      // hızlı yardım penceresi de çizilsin
      await page.click(".cb-ac");
      await expect(page.locator(".cb-mesaj.bot").first()).toBeVisible();
      expect(await page.evaluate(() => window.ihlaller)).toEqual([]);
    });
  }

  test("sayfaya sızan yabancı kod çalışmaz", async ({ page }) => {
    const istekler = [];
    await page.route("https://kotu-site.test/**", (r) => { istekler.push(r.request().url()); r.fulfill({ contentType: "text/javascript", body: "window.sizdi = 'dis betik'" }); });
    await ihlalleriTopla(page);
    await page.goto("index.html");
    await page.evaluate(async () => {
      const s = document.createElement("script"); s.textContent = "window.sizdi = 'satir ici'"; document.body.append(s);
      const d = document.createElement("script"); d.src = "https://kotu-site.test/x.js"; document.body.append(d);
      const i = document.createElement("div"); i.innerHTML = `<img src="yok.png" onerror="window.sizdi = 'onerror'">`; document.body.append(i);
      const f = document.createElement("iframe"); f.src = "https://kotu-site.test/form.html"; document.body.append(f);
      await fetch("https://kotu-site.test/topla").catch(() => {});
      await new Promise(r => setTimeout(r, 600));
    });
    expect(await page.evaluate(() => window.sizdi)).toBeUndefined();
    expect(istekler).toEqual([]);
    const ihlal = (await page.evaluate(() => window.ihlaller)).join("\n");
    for (const tur of ["script-src-elem: inline", "script-src-elem: https://kotu-site.test", "script-src-attr: inline", "frame-src: https://kotu-site.test", "connect-src: https://kotu-site.test"]) expect(ihlal).toContain(tur);
  });

  test("hızlı yardım bir yapay zekâ adresine bağlanırsa yalnız o adrese izin verilir", async ({ page }) => {
    expect(uret()["index.html"]).not.toContain("connect-src");
    const chatbotAI = { aktif: true, endpoint: "https://yardim.ornek.test/soru" };
    const sayfa = uret({ ayar: { chatbotAI } })["index.html"];
    expect(sayfa).toContain("connect-src 'self' https://yardim.ornek.test;");
    const cors = { "access-control-allow-origin": "*" }, istekler = [];
    await page.route("https://yardim.ornek.test/**", (r) => r.fulfill({ headers: cors, json: { yanit: "Cevap yapay zekâdan" } }));
    await page.route("https://kotu-site.test/**", (r) => { istekler.push(r.request().url()); r.fulfill({ headers: cors, body: "" }); });
    await page.route("**/index.html", (r) => r.fulfill({ contentType: "text/html; charset=utf-8", body: sayfa }));
    await page.route("**/assets/js/config.js", async (r) => {
      const yanit = await r.fetch();
      r.fulfill({ response: yanit, body: `${await yanit.text()}\nwindow.ALTINDAG_CONFIG.chatbotAI = ${JSON.stringify(chatbotAI)};\n` });
    });
    await page.goto("index.html");
    await page.click(".cb-ac");
    await page.fill("#cbInput", "perde");
    await page.press("#cbInput", "Enter");
    await expect(page.locator("#cbAkis")).toContainText("Cevap yapay zekâdan");
    await page.evaluate(() => fetch("https://kotu-site.test/topla").catch(() => {}));
    expect(istekler).toEqual([]);
  });

  test("iletişim sayfasındaki harita Google Haritalar'dan açılır", async ({ page }) => {
    // Google'a gerçek istek gitmesin: cevabı test verir
    await page.route("https://www.google.com/**", (r) => r.fulfill({ contentType: "text/html", body: "<p>harita</p>" }));
    await page.route("**/assets/js/config.js", async (r) => {
      const yanit = await r.fetch();
      r.fulfill({ response: yanit, body: await yanit.text() + '\nwindow.ALTINDAG_CONFIG.iletisim.haritaEmbed = "https://www.google.com/maps/embed?pb=deneme";\n' });
    });
    await ihlalleriTopla(page);
    await page.goto("iletisim.html");
    await page.locator("#harita").scrollIntoViewIfNeeded();
    await expect(page.frameLocator("#harita iframe").locator("p")).toHaveText("harita");
    expect(await page.evaluate(() => window.ihlaller)).toEqual([]);
  });
});
